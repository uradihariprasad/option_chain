import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { scoringConfig } from "@/db/schema";
import { eq } from "drizzle-orm";
import { DEFAULT_SUPPORT_WEIGHTS, DEFAULT_RESISTANCE_WEIGHTS } from "@/lib/scoring-config";

export async function GET() {
  try {
    const configs = await db.select().from(scoringConfig);
    const configMap: Record<string, unknown> = {};
    for (const c of configs) {
      configMap[c.configKey] = c.configValue;
    }

    return NextResponse.json({
      supportWeights: configMap["support_weights"] ?? DEFAULT_SUPPORT_WEIGHTS,
      resistanceWeights: configMap["resistance_weights"] ?? DEFAULT_RESISTANCE_WEIGHTS,
    });
  } catch {
    return NextResponse.json({
      supportWeights: DEFAULT_SUPPORT_WEIGHTS,
      resistanceWeights: DEFAULT_RESISTANCE_WEIGHTS,
    });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { supportWeights, resistanceWeights } = body;

    if (supportWeights) {
      const existing = await db
        .select()
        .from(scoringConfig)
        .where(eq(scoringConfig.configKey, "support_weights"));
      if (existing.length > 0) {
        await db
          .update(scoringConfig)
          .set({
            configValue: supportWeights,
            updatedAt: new Date(),
          })
          .where(eq(scoringConfig.configKey, "support_weights"));
      } else {
        await db.insert(scoringConfig).values({
          configKey: "support_weights",
          configValue: supportWeights,
        });
      }
    }

    if (resistanceWeights) {
      const existing = await db
        .select()
        .from(scoringConfig)
        .where(eq(scoringConfig.configKey, "resistance_weights"));
      if (existing.length > 0) {
        await db
          .update(scoringConfig)
          .set({
            configValue: resistanceWeights,
            updatedAt: new Date(),
          })
          .where(eq(scoringConfig.configKey, "resistance_weights"));
      } else {
        await db.insert(scoringConfig).values({
          configKey: "resistance_weights",
          configValue: resistanceWeights,
        });
      }
    }

    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json(
      { error: "Failed to update config", details: message },
      { status: 500 }
    );
  }
}
