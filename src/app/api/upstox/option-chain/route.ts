import { NextRequest, NextResponse } from "next/server";
import { analyzeOptionChain } from "@/lib/analysis-engine";
import { findStock } from "@/lib/fno-instruments";
import { db } from "@/db";
import {
  supportHistory,
  resistanceHistory,
  alertHistory,
  oiHistory,
} from "@/db/schema";
import type { MarketData } from "@/lib/types";
import { gunzipSync } from "zlib";

// ============================================================================
// DYNAMIC INSTRUMENT RESOLVER
// ============================================================================

interface UpstoxInstrumentEntry {
  instrument_key: string;
  trading_symbol: string;
  name: string;
  exchange: string;
  instrument_type: string;
}

let instrumentMap: Map<string, string> | null = null;
let mapTimestamp = 0;
const MAP_TTL = 24 * 60 * 60 * 1000; // 24 hours

async function resolveInstrumentKey(symbol: string): Promise<string | null> {
  try {
    // Build/use cached map of trading_symbol -> instrument_key
    if (!instrumentMap || Date.now() - mapTimestamp > MAP_TTL) {
      const resp = await fetch(
        "https://assets.upstox.com/market-quote/instruments/exchange/NSE.json.gz",
        { headers: { Accept: "application/gzip" } }
      );
      if (resp.ok) {
        const buffer = Buffer.from(await resp.arrayBuffer());
        const decompressed = gunzipSync(buffer);
        const instruments: UpstoxInstrumentEntry[] = JSON.parse(decompressed.toString());
        
        instrumentMap = new Map();
        for (const inst of instruments) {
          if (inst.instrument_type === "EQ" || inst.instrument_type === "EQUITY") {
            instrumentMap.set(inst.trading_symbol.toUpperCase(), inst.instrument_key);
          }
        }
        mapTimestamp = Date.now();
      }
    }

    if (instrumentMap) {
      const key = instrumentMap.get(symbol.toUpperCase());
      if (key) return key;
    }
    return null;
  } catch (err) {
    console.error("Error resolving instrument key:", err);
    return null;
  }
}

async function getExpiryDates(
  instrumentKey: string,
  accessToken: string
): Promise<string[]> {
  try {
    const url = `https://api.upstox.com/v2/option/contract?instrument_key=${encodeURIComponent(instrumentKey)}`;
    const resp = await fetch(url, {
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
    });
    
    const text = await resp.text();
    
    // Check if response is HTML (error page)
    if (text.startsWith('<!') || text.startsWith('<html')) {
      console.error("Upstox returned HTML instead of JSON for expiry dates");
      return [];
    }
    
    if (!resp.ok) {
      console.error("Expiry dates fetch failed:", resp.status, text);
      return [];
    }
    
    const data = JSON.parse(text);
    if (data.status === "success" && Array.isArray(data.data)) {
      const expiries = new Set<string>();
      for (const contract of data.data) {
        if (contract.expiry) {
          expiries.add(contract.expiry);
        }
      }
      const sorted = Array.from(expiries).sort();
      return sorted;
    }
    return [];
  } catch (error) {
    console.error("Error fetching expiry dates:", error);
    return [];
  }
}

async function fetchOptionChain(
  instrumentKey: string,
  expiryDate: string,
  accessToken: string
) {
  const url = `https://api.upstox.com/v2/option/chain?instrument_key=${encodeURIComponent(instrumentKey)}&expiry_date=${encodeURIComponent(expiryDate)}`;
  const resp = await fetch(url, {
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
  });
  
  const text = await resp.text();
  
  // Check if response is HTML (error page)
  if (text.startsWith('<!') || text.startsWith('<html') || text.startsWith('<HTML')) {
    throw new Error("Upstox API returned an error page. Your access token may be invalid or expired. Please login again with a valid token.");
  }
  
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error(`Invalid response from Upstox API: ${text.substring(0, 100)}...`);
  }
  
  if (!resp.ok) {
    const errorMsg = data?.message || data?.error || text.substring(0, 200);
    if (resp.status === 401) {
      throw new Error("Access token is invalid or expired. Please login again with a new token.");
    }
    if (resp.status === 429) {
      throw new Error("Rate limit exceeded. Please wait a moment and try again.");
    }
    throw new Error(`Upstox API error (${resp.status}): ${errorMsg}`);
  }
  
  if (data.status !== "success") {
    throw new Error(`Upstox API error: ${data.message || data.status || "Unknown error"}`);
  }
  
  return data.data;
}

async function fetchMarketQuote(
  instrumentKey: string,
  accessToken: string
) {
  try {
    const url = `https://api.upstox.com/v2/market-quote/quotes?instrument_key=${encodeURIComponent(instrumentKey)}`;
    const resp = await fetch(url, {
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
    });
    
    const text = await resp.text();
    
    // Check if response is HTML (error page)
    if (text.startsWith('<!') || text.startsWith('<html') || text.startsWith('<HTML')) {
      console.error("Market quote returned HTML instead of JSON");
      return null;
    }
    
    if (!resp.ok) {
      console.error("Market quote fetch failed:", resp.status, text.substring(0, 200));
      return null;
    }
    
    const data = JSON.parse(text);
    if (data.status === "success" && data.data) {
      const keys = Object.keys(data.data);
      if (keys.length > 0) {
        return data.data[keys[0]];
      }
    }
    return null;
  } catch (error) {
    console.error("Error fetching market quote:", error);
    return null;
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const symbol = searchParams.get("symbol");
    const expiryParam = searchParams.get("expiry");
    // Support token via query param as fallback
    const tokenFromQuery = searchParams.get("token");
    
    // Try multiple header variations (headers are case-insensitive but some environments differ)
    const accessToken = 
      request.headers.get("x-upstox-token") || 
      request.headers.get("X-Upstox-Token") ||
      request.headers.get("X-UPSTOX-TOKEN") ||
      tokenFromQuery;

    if (!symbol) {
      return NextResponse.json({ error: "Symbol is required" }, { status: 400 });
    }

    if (!accessToken) {
      return NextResponse.json(
        { error: "Access token is required. Please login again." },
        { status: 401 }
      );
    }

    let stock = findStock(symbol);
    
    // If stock not in hardcoded list, try dynamic resolve
    if (!stock) {
      const dynamicKey = await resolveInstrumentKey(symbol);
      if (dynamicKey) {
        stock = { symbol: symbol.toUpperCase(), name: symbol.toUpperCase(), instrumentKey: dynamicKey };
      } else {
        return NextResponse.json(
          { error: `Stock '${symbol}' not found. Try searching with exact NSE symbol.` },
          { status: 404 }
        );
      }
    }

    let expiryDate = expiryParam;
    let allExpiries: string[] = [];
    let usedInstrumentKey = stock.instrumentKey;

    // Try to get expiry dates with the hardcoded key first
    allExpiries = await getExpiryDates(usedInstrumentKey, accessToken);
    
    // If no expiries found, try resolving instrument key dynamically
    if (allExpiries.length === 0) {
      const dynamicKey = await resolveInstrumentKey(stock.symbol);
      if (dynamicKey && dynamicKey !== usedInstrumentKey) {
        usedInstrumentKey = dynamicKey;
        allExpiries = await getExpiryDates(usedInstrumentKey, accessToken);
      }
    }
    
    if (allExpiries.length === 0) {
      return NextResponse.json(
        { error: `No F&O contracts found for ${stock.symbol}. This stock may not have active options or the instrument key may be incorrect.` },
        { status: 404 }
      );
    }

    if (!expiryDate) {
      expiryDate = allExpiries[0];
    }

    const rawChain = await fetchOptionChain(
      usedInstrumentKey,
      expiryDate,
      accessToken
    );

    if (!rawChain || rawChain.length === 0) {
      return NextResponse.json(
        { error: "No option chain data returned" },
        { status: 404 }
      );
    }

    // Fetch market quote for price/volume/liquidity data
    const quote = await fetchMarketQuote(usedInstrumentKey, accessToken);
    
    // Build MarketData object from quote
    let marketData: MarketData | undefined;
    if (quote) {
      marketData = {
        ltp: quote.last_price ?? rawChain[0]?.underlying_spot_price ?? 0,
        open: quote.ohlc?.open ?? quote.last_price ?? 0,
        high: quote.ohlc?.high ?? quote.last_price ?? 0,
        low: quote.ohlc?.low ?? quote.last_price ?? 0,
        close: quote.ohlc?.close ?? quote.last_price ?? 0,
        volume: quote.volume ?? 0,
        bidPrice: quote.depth?.buy?.[0]?.price ?? quote.last_price ?? 0,
        askPrice: quote.depth?.sell?.[0]?.price ?? quote.last_price ?? 0,
        bidQty: quote.depth?.buy?.[0]?.quantity ?? 0,
        askQty: quote.depth?.sell?.[0]?.quantity ?? 0,
        totalBuyQty: quote.total_buy_quantity ?? 
          (quote.depth?.buy?.reduce((s: number, b: { quantity?: number }) => s + (b.quantity ?? 0), 0) ?? 0),
        totalSellQty: quote.total_sell_quantity ?? 
          (quote.depth?.sell?.reduce((s: number, b: { quantity?: number }) => s + (b.quantity ?? 0), 0) ?? 0),
      };
    }

    // Run analysis with market data for exact level detection
    const analysis = analyzeOptionChain(rawChain, stock.symbol, undefined, undefined, marketData);

    // Update price change from quote
    if (quote) {
      const net = quote.net_change ?? 0;
      const pctChange = quote.percentage_change ?? 0;
      analysis.priceChange = net;
      analysis.priceChangePercent = pctChange;
      if (quote.last_price) {
        analysis.currentPrice = quote.last_price;
      }
    }

    try {
      for (const s of analysis.supports) {
        await db.insert(supportHistory).values({
          symbol: stock.symbol,
          level: s.level,
          strikePrice: s.center,
          strength: s.strength,
          status: s.status,
          putOi: s.putOi,
          changeInPutOi: s.changeInPutOi,
        });
      }
      for (const r of analysis.resistances) {
        await db.insert(resistanceHistory).values({
          symbol: stock.symbol,
          level: r.level,
          strikePrice: r.center,
          strength: r.strength,
          status: r.status,
          callOi: r.callOi,
          changeInCallOi: r.changeInCallOi,
        });
      }
      for (const a of analysis.alerts) {
        await db.insert(alertHistory).values({
          symbol: stock.symbol,
          alertType: a.type,
          message: a.message,
          severity: a.severity,
          data: { timestamp: a.timestamp },
        });
      }
      const topStrikes = analysis.optionChain
        .filter((r) => r.callOi > 0 || r.putOi > 0)
        .sort((a, b) => (b.callOi + b.putOi) - (a.callOi + a.putOi))
        .slice(0, 20);
      for (const row of topStrikes) {
        await db.insert(oiHistory).values({
          symbol: stock.symbol,
          strikePrice: row.strikePrice,
          callOi: row.callOi,
          putOi: row.putOi,
          callChangeOi: row.callChangeOi,
          putChangeOi: row.putChangeOi,
          callLtp: row.callLtp,
          putLtp: row.putLtp,
          callVolume: row.callVolume,
          putVolume: row.putVolume,
        });
      }
    } catch {
      // DB writes are non-critical; log silently
    }

    return NextResponse.json({
      ...analysis,
      availableExpiries: allExpiries,
      instrumentKey: stock.instrumentKey,
      stockName: stock.name,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json(
      { error: "Failed to fetch option chain", details: message },
      { status: 500 }
    );
  }
}
