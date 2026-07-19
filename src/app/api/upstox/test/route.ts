import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { accessToken, symbol } = body;

    if (!accessToken) {
      return NextResponse.json({ error: "Access token required" }, { status: 400 });
    }

    interface TestResult {
      name: string;
      status?: number;
      ok?: boolean;
      isHtml?: boolean;
      response?: string;
      error?: string;
      url?: string;
      expiry?: string | null;
    }
    
    const tests: TestResult[] = [];
    
    const results = {
      tokenLength: accessToken.length,
      tokenStart: accessToken.substring(0, 20) + "...",
      tests,
    };

    // Test 1: User Profile
    try {
      const profileResp = await fetch("https://api.upstox.com/v2/user/profile", {
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
      });
      const profileText = await profileResp.text();
      const isHtml = profileText.startsWith('<!') || profileText.toLowerCase().startsWith('<html');
      
      tests.push({
        name: "User Profile",
        status: profileResp.status,
        ok: profileResp.ok,
        isHtml,
        response: isHtml ? "HTML Error Page" : profileText.substring(0, 300),
      });
    } catch (e) {
      tests.push({
        name: "User Profile",
        error: e instanceof Error ? e.message : "Unknown error",
      });
    }

    // Test 2: Option Contracts (to get expiry)
    const instrumentKey = symbol === "NIFTY" 
      ? "NSE_INDEX|Nifty 50" 
      : "NSE_EQ|INE002A01018"; // RELIANCE default
    
    try {
      const contractsUrl = `https://api.upstox.com/v2/option/contract?instrument_key=${encodeURIComponent(instrumentKey)}`;
      const contractsResp = await fetch(contractsUrl, {
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
      });
      const contractsText = await contractsResp.text();
      const isHtml = contractsText.startsWith('<!') || contractsText.toLowerCase().startsWith('<html');
      
      let expiry = null;
      if (!isHtml && contractsResp.ok) {
        try {
          const data = JSON.parse(contractsText);
          if (data.data && data.data.length > 0) {
            expiry = data.data[0].expiry;
          }
        } catch {}
      }
      
      tests.push({
        name: "Option Contracts",
        url: contractsUrl,
        status: contractsResp.status,
        ok: contractsResp.ok,
        isHtml,
        expiry,
        response: isHtml ? "HTML Error Page" : contractsText.substring(0, 300),
      });
    } catch (e) {
      tests.push({
        name: "Option Contracts",
        error: e instanceof Error ? e.message : "Unknown error",
      });
    }

    // Test 3: Market Quote
    try {
      const quoteUrl = `https://api.upstox.com/v2/market-quote/quotes?instrument_key=${encodeURIComponent(instrumentKey)}`;
      const quoteResp = await fetch(quoteUrl, {
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
      });
      const quoteText = await quoteResp.text();
      const isHtml = quoteText.startsWith('<!') || quoteText.toLowerCase().startsWith('<html');
      
      tests.push({
        name: "Market Quote",
        url: quoteUrl,
        status: quoteResp.status,
        ok: quoteResp.ok,
        isHtml,
        response: isHtml ? "HTML Error Page" : quoteText.substring(0, 300),
      });
    } catch (e) {
      tests.push({
        name: "Market Quote",
        error: e instanceof Error ? e.message : "Unknown error",
      });
    }

    return NextResponse.json(results);
  } catch (error) {
    return NextResponse.json({
      error: "Test failed",
      details: error instanceof Error ? error.message : "Unknown error",
    }, { status: 500 });
  }
}
