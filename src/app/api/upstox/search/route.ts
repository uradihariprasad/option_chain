import { NextRequest, NextResponse } from "next/server";
import { searchStocks, getStockCount, FNO_STOCKS } from "@/lib/fno-instruments";
import { gunzipSync } from "zlib";

interface UpstoxInstrumentEntry {
  instrument_key: string;
  trading_symbol: string;
  name: string;
  instrument_type: string;
  exchange: string;
}

// Cache for dynamic instruments
let dynamicInstrumentCache: Map<string, { symbol: string; name: string; instrumentKey: string }> | null = null;
let cacheTs = 0;
const TTL = 24 * 60 * 60 * 1000;

async function getDynamicInstruments(): Promise<Map<string, { symbol: string; name: string; instrumentKey: string }>> {
  if (dynamicInstrumentCache && Date.now() - cacheTs < TTL) {
    return dynamicInstrumentCache;
  }
  
  try {
    const resp = await fetch(
      "https://assets.upstox.com/market-quote/instruments/exchange/NSE.json.gz",
      { headers: { Accept: "application/gzip" } }
    );
    if (!resp.ok) return dynamicInstrumentCache ?? new Map();
    
    const buffer = Buffer.from(await resp.arrayBuffer());
    const decompressed = gunzipSync(buffer);
    const instruments: UpstoxInstrumentEntry[] = JSON.parse(decompressed.toString());
    
    const map = new Map<string, { symbol: string; name: string; instrumentKey: string }>();
    
    for (const inst of instruments) {
      if (inst.instrument_type === "EQ" || inst.instrument_type === "EQUITY") {
        map.set(inst.trading_symbol.toUpperCase(), {
          symbol: inst.trading_symbol,
          name: inst.name || inst.trading_symbol,
          instrumentKey: inst.instrument_key,
        });
      }
    }
    
    dynamicInstrumentCache = map;
    cacheTs = Date.now();
    return map;
  } catch {
    return dynamicInstrumentCache ?? new Map();
  }
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q") ?? "";

  // First search hardcoded list
  const hardcodedResults = searchStocks(query);
  
  // Collect symbols already in results
  const existingSymbols = new Set(hardcodedResults.map(s => s.symbol.toUpperCase()));
  
  // If query has 2+ chars, also search dynamic instruments for more results
  if (query.trim().length >= 2) {
    try {
      const dynamicMap = await getDynamicInstruments();
      const q = query.toUpperCase().trim();
      
      for (const [sym, data] of dynamicMap) {
        if (existingSymbols.has(sym)) continue;
        if (hardcodedResults.length >= 20) break;
        
        if (sym.includes(q) || data.name.toUpperCase().includes(q)) {
          hardcodedResults.push(data);
          existingSymbols.add(sym);
        }
      }
    } catch {
      // Silently fail dynamic search
    }
  }

  return NextResponse.json({ 
    results: hardcodedResults,
    totalStocks: getStockCount(),
    hardcodedCount: FNO_STOCKS.length,
  });
}
