import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { supportHistory, resistanceHistory, alertHistory } from "@/db/schema";
import { desc, eq } from "drizzle-orm";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const symbol = searchParams.get("symbol");
    const type = searchParams.get("type") ?? "all";

    if (!symbol) {
      return NextResponse.json({ error: "Symbol is required" }, { status: 400 });
    }

    const result: Record<string, unknown> = {};

    if (type === "all" || type === "support") {
      const supports = await db
        .select()
        .from(supportHistory)
        .where(eq(supportHistory.symbol, symbol.toUpperCase()))
        .orderBy(desc(supportHistory.createdAt))
        .limit(50);
      result.supports = supports;
    }

    if (type === "all" || type === "resistance") {
      const resistances = await db
        .select()
        .from(resistanceHistory)
        .where(eq(resistanceHistory.symbol, symbol.toUpperCase()))
        .orderBy(desc(resistanceHistory.createdAt))
        .limit(50);
      result.resistances = resistances;
    }

    if (type === "all" || type === "alerts") {
      const alerts = await db
        .select()
        .from(alertHistory)
        .where(eq(alertHistory.symbol, symbol.toUpperCase()))
        .orderBy(desc(alertHistory.createdAt))
        .limit(50);
      result.alerts = alerts;
    }

    return NextResponse.json(result);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json(
      { error: "Failed to fetch history", details: message },
      { status: 500 }
    );
  }
}
