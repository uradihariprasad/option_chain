import { NextRequest, NextResponse } from "next/server";
import { gunzipSync } from "zlib";

interface UpstoxInstrument {
  instrument_key: string;
  trading_symbol: string;
  name: string;
  exchange: string;
  instrument_type: string;
  lot_size: number;
  isin?: string;
  segment?: string;
}

// In-memory cache
let instrumentCache: UpstoxInstrument[] | null = null;
let cacheTimestamp = 0;
const CACHE_TTL = 24 * 60 * 60 * 1000; // 24 hours

async function fetchInstruments(): Promise<UpstoxInstrument[]> {
  // Return cache if fresh
  if (instrumentCache && Date.now() - cacheTimestamp < CACHE_TTL) {
    return instrumentCache;
  }

  try {
    // Fetch gzipped JSON from Upstox
    const resp = await fetch(
      "https://assets.upstox.com/market-quote/instruments/exchange/NSE.json.gz",
      { headers: { Accept: "application/gzip" } }
    );

    if (!resp.ok) {
      throw new Error(`Failed to fetch instruments: ${resp.status}`);
    }

    const buffer = Buffer.from(await resp.arrayBuffer());
    const decompressed = gunzipSync(buffer);
    const instruments: UpstoxInstrument[] = JSON.parse(decompressed.toString());

    // Cache it
    instrumentCache = instruments;
    cacheTimestamp = Date.now();

    return instruments;
  } catch (error) {
    console.error("Error fetching instruments:", error);
    // Return stale cache if available
    if (instrumentCache) return instrumentCache;
    throw error;
  }
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q")?.toUpperCase().trim() ?? "";
  const type = searchParams.get("type") ?? "EQ"; // EQ for equity, FO for options

  try {
    const instruments = await fetchInstruments();

    let filtered: UpstoxInstrument[];

    if (type === "FO_STOCKS") {
      // Find all unique equity stocks that also have F&O contracts
      // Step 1: Find all FO trading symbols
      const foSymbols = new Set<string>();
      for (const inst of instruments) {
        if (
          inst.instrument_type === "OPTIDX" ||
          inst.instrument_type === "OPTSTK" ||
          inst.instrument_type === "FUTIDX" ||
          inst.instrument_type === "FUTSTK"
        ) {
          // Extract the base symbol
          const sym = inst.trading_symbol.split(/\d/)[0];
          if (sym) foSymbols.add(sym);
        }
      }

      // Step 2: Find the equity instruments for those symbols
      filtered = instruments.filter(
        (inst) =>
          (inst.instrument_type === "EQ" || inst.instrument_type === "EQUITY") &&
          inst.exchange === "NSE" &&
          foSymbols.has(inst.trading_symbol)
      );

      // Also add index instruments
      const indexInstruments = instruments.filter(
        (inst) =>
          inst.segment === "NSE_INDEX" ||
          inst.instrument_key?.startsWith("NSE_INDEX")
      );
      filtered = [...filtered, ...indexInstruments];
    } else if (query) {
      // Search by symbol or name
      filtered = instruments.filter(
        (inst) =>
          (inst.instrument_type === "EQ" || inst.instrument_type === "EQUITY" || inst.segment === "NSE_INDEX" || inst.instrument_key?.startsWith("NSE_INDEX")) &&
          (inst.trading_symbol?.toUpperCase().includes(query) ||
            inst.name?.toUpperCase().includes(query))
      );
    } else {
      filtered = instruments
        .filter(
          (inst) =>
            inst.instrument_type === "EQ" || inst.instrument_type === "EQUITY"
        )
        .slice(0, 50);
    }

    const results = filtered.slice(0, 100).map((inst) => ({
      symbol: inst.trading_symbol,
      name: inst.name,
      instrumentKey: inst.instrument_key,
      exchange: inst.exchange,
      type: inst.instrument_type,
      isin: inst.isin,
    }));

    return NextResponse.json({
      results,
      total: filtered.length,
      cached: Date.now() - cacheTimestamp < 1000 ? false : true,
    });
  } catch (error) {
    return NextResponse.json(
      {
        error: "Failed to fetch instruments",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
