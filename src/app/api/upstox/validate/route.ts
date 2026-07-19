import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { accessToken } = body;

    if (!accessToken || typeof accessToken !== "string") {
      return NextResponse.json(
        { error: "Access token is required" },
        { status: 400 }
      );
    }

    // Trim and clean the token
    const cleanToken = accessToken.trim();
    
    if (cleanToken.length < 10) {
      return NextResponse.json(
        { error: "Access token appears to be invalid (too short)" },
        { status: 400 }
      );
    }

    const response = await fetch(
      "https://api.upstox.com/v2/user/profile",
      {
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${cleanToken}`,
        },
      }
    );

    const text = await response.text();
    
    // Check if response is HTML (error page)
    if (text.startsWith('<!') || text.startsWith('<html') || text.startsWith('<HTML')) {
      return NextResponse.json(
        { error: "Upstox API is temporarily unavailable. Please try again later." },
        { status: 503 }
      );
    }

    let data;
    try {
      data = JSON.parse(text);
    } catch {
      return NextResponse.json(
        { error: "Invalid response from Upstox API" },
        { status: 502 }
      );
    }

    if (!response.ok) {
      const errorMsg = data?.message || data?.error || "Invalid access token";
      return NextResponse.json(
        { error: errorMsg },
        { status: 401 }
      );
    }

    if (data.status !== "success") {
      return NextResponse.json(
        { error: data.message || "Token validation failed" },
        { status: 401 }
      );
    }

    return NextResponse.json({
      valid: true,
      user: data.data,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json(
      { error: "Failed to validate token", details: message },
      { status: 500 }
    );
  }
}
