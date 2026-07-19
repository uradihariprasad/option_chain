import type {
  UpstoxOptionChainRow,
  OptionChainRow,
  SupportLevel,
  ResistanceLevel,
  Alert,
  ScoringWeights,
  StockAnalysis,
  MarketData,
  PriceConfirmation,
  ExpectedMove,
} from "./types";
import {
  DEFAULT_SUPPORT_WEIGHTS,
  DEFAULT_RESISTANCE_WEIGHTS,
  getSupportStatus,
  getResistanceStatus,
} from "./scoring-config";

// ============================================================================
// CONFIGURATION - All thresholds are configurable
// ============================================================================
const CONFIG = {
  // Immediate strikes configuration
  IMMEDIATE_STRIKES_ABOVE: 3,    // Number of immediate strikes above spot for resistance
  IMMEDIATE_STRIKES_BELOW: 3,    // Number of immediate strikes below spot for support
  
  // Rejection/Bounce detection
  MIN_REJECTION_COUNT: 3,
  MIN_BOUNCE_COUNT: 3,
  
  // Pressure ratios
  BUYING_PRESSURE_RATIO: 1.5,
  SELLING_PRESSURE_RATIO: 1.5,
  
  // Volume confirmation
  VOLUME_SURGE_MULTIPLIER: 1.3,
  
  // Confidence weights
  CONFIDENCE_WEIGHTS: {
    optionChain: 0.40,
    priceAction: 0.25,
    volume: 0.20,
    liquidity: 0.15,
  },
  
  // Zone width factors
  MIN_ZONE_WIDTH_PERCENT: 0.002,
  MAX_ZONE_WIDTH_PERCENT: 0.01,
};

// ============================================================================
// STEP 1: BUILD OPTION CHAIN DATA
// ============================================================================
function buildOptionChainRows(
  data: UpstoxOptionChainRow[],
  spotPrice: number
): OptionChainRow[] {
  const strikes = data.map((row) => row.strike_price).sort((a, b) => a - b);
  let atmStrike = strikes[0];
  let minDiff = Math.abs(spotPrice - strikes[0]);
  for (const s of strikes) {
    const diff = Math.abs(spotPrice - s);
    if (diff < minDiff) {
      minDiff = diff;
      atmStrike = s;
    }
  }

  return data
    .map((row) => ({
      strikePrice: row.strike_price,
      callOi: row.call_options?.market_data?.oi ?? 0,
      putOi: row.put_options?.market_data?.oi ?? 0,
      callChangeOi:
        (row.call_options?.market_data?.oi ?? 0) -
        (row.call_options?.market_data?.prev_oi ?? 0),
      putChangeOi:
        (row.put_options?.market_data?.oi ?? 0) -
        (row.put_options?.market_data?.prev_oi ?? 0),
      callLtp: row.call_options?.market_data?.ltp ?? 0,
      putLtp: row.put_options?.market_data?.ltp ?? 0,
      callVolume: row.call_options?.market_data?.volume ?? 0,
      putVolume: row.put_options?.market_data?.volume ?? 0,
      callIv: row.call_options?.option_greeks?.iv ?? 0,
      putIv: row.put_options?.option_greeks?.iv ?? 0,
      pcr: row.pcr ?? 0,
      isAtm: row.strike_price === atmStrike,
    }))
    .sort((a, b) => a.strikePrice - b.strikePrice);
}

// ============================================================================
// STEP 2: GET IMMEDIATE STRIKES AROUND SPOT
// ============================================================================

/**
 * Get the immediate strikes around the spot price
 * Returns strikes above and below the current spot
 */
function getImmediateStrikes(
  chain: OptionChainRow[],
  spotPrice: number
): { strikesAbove: OptionChainRow[]; strikesBelow: OptionChainRow[] } {
  // Sort all strikes
  const sortedChain = [...chain].sort((a, b) => a.strikePrice - b.strikePrice);
  
  // Find index of ATM or nearest strike
  let atmIndex = 0;
  let minDiff = Math.abs(sortedChain[0].strikePrice - spotPrice);
  for (let i = 1; i < sortedChain.length; i++) {
    const diff = Math.abs(sortedChain[i].strikePrice - spotPrice);
    if (diff < minDiff) {
      minDiff = diff;
      atmIndex = i;
    }
  }

  // Get immediate strikes below spot (for support)
  const strikesBelow: OptionChainRow[] = [];
  for (let i = atmIndex; i >= 0 && strikesBelow.length < CONFIG.IMMEDIATE_STRIKES_BELOW; i--) {
    if (sortedChain[i].strikePrice < spotPrice || 
        (sortedChain[i].strikePrice <= spotPrice && strikesBelow.length === 0)) {
      strikesBelow.push(sortedChain[i]);
    }
  }

  // Get immediate strikes above spot (for resistance)
  const strikesAbove: OptionChainRow[] = [];
  for (let i = atmIndex; i < sortedChain.length && strikesAbove.length < CONFIG.IMMEDIATE_STRIKES_ABOVE; i++) {
    if (sortedChain[i].strikePrice > spotPrice ||
        (sortedChain[i].strikePrice >= spotPrice && strikesAbove.length === 0)) {
      strikesAbove.push(sortedChain[i]);
    }
  }

  return { strikesAbove, strikesBelow };
}

// ============================================================================
// STEP 3: CALCULATE DYNAMIC CENTER FOR EACH STRIKE
// ============================================================================

/**
 * Calculate dynamic center price for a strike based on OI and market data
 * The center can shift from the strike price based on:
 * - OI concentration
 * - Premium levels
 * - Neighboring strike influence
 */
function calculateDynamicCenterForStrike(
  row: OptionChainRow,
  neighbors: OptionChainRow[],
  spotPrice: number,
  type: "support" | "resistance",
  _marketData: MarketData
): { center: number; zoneStart: number; zoneEnd: number } {
  const strike = row.strikePrice;
  const isSupport = type === "support";
  
  // Get OI and premium data
  const oi = isSupport ? row.putOi : row.callOi;
  const changeOi = isSupport ? row.putChangeOi : row.callChangeOi;
  const ltp = isSupport ? row.putLtp : row.callLtp;
  
  // Base center starts at strike
  let center = strike;
  
  // Adjust center based on premium
  // Higher premium = more buffer before the strike acts as support/resistance
  if (ltp > 0) {
    const premiumAdjust = ltp * 0.15; // 15% of premium as adjustment
    if (isSupport) {
      // Support tends to be slightly above the strike (premium adds buffer)
      center = strike + premiumAdjust;
    } else {
      // Resistance tends to be slightly below the strike
      center = strike - premiumAdjust;
    }
  }
  
  // Adjust based on fresh writing (change in OI)
  // Fresh writing pulls the center toward where new positions are built
  if (changeOi > 0 && oi > 0) {
    const freshRatio = changeOi / oi;
    const freshAdjust = Math.min(freshRatio * 5, 1); // Max 1% adjustment
    if (isSupport) {
      center = center + (strike * 0.001 * freshAdjust);
    } else {
      center = center - (strike * 0.001 * freshAdjust);
    }
  }
  
  // Neighboring strike influence
  // If adjacent strikes have significant OI, they pull the center
  for (const neighbor of neighbors) {
    const neighborOi = isSupport ? neighbor.putOi : neighbor.callOi;
    if (neighborOi > oi * 0.5) { // Neighbor has at least 50% of main strike OI
      const weight = neighborOi / (oi + neighborOi);
      const pull = (neighbor.strikePrice - strike) * weight * 0.2; // 20% pull factor
      center += pull;
    }
  }
  
  // Calculate zone width based on:
  // 1. Distance between strikes
  // 2. OI concentration
  // 3. Volatility (implied by premium)
  
  let strikeGap = 50; // Default
  if (neighbors.length > 0) {
    const gaps = neighbors.map(n => Math.abs(n.strikePrice - strike));
    strikeGap = Math.min(...gaps);
  }
  
  // Zone width adapts based on OI - higher OI = tighter zone (more precise)
  const maxOiInNeighborhood = Math.max(
    oi,
    ...neighbors.map(n => isSupport ? n.putOi : n.callOi)
  );
  const oiConcentration = oi / (maxOiInNeighborhood || 1);
  
  // Zone is 30-60% of strike gap based on concentration
  const zoneWidthFactor = 0.6 - (oiConcentration * 0.3); // Higher concentration = tighter
  const halfZoneWidth = (strikeGap * zoneWidthFactor) / 2;
  
  // Apply min/max constraints
  const minHalfWidth = spotPrice * CONFIG.MIN_ZONE_WIDTH_PERCENT;
  const maxHalfWidth = spotPrice * CONFIG.MAX_ZONE_WIDTH_PERCENT;
  const constrainedHalfWidth = Math.max(minHalfWidth, Math.min(maxHalfWidth, halfZoneWidth));
  
  const zoneStart = Math.round((center - constrainedHalfWidth) * 100) / 100;
  const zoneEnd = Math.round((center + constrainedHalfWidth) * 100) / 100;
  
  return {
    center: Math.round(center * 100) / 100,
    zoneStart,
    zoneEnd,
  };
}

// ============================================================================
// STEP 4: CALCULATE STRENGTH FOR EACH STRIKE
// ============================================================================

function calculateStrikeStrength(
  row: OptionChainRow,
  allRows: OptionChainRow[],
  neighbors: OptionChainRow[],
  type: "support" | "resistance",
  weights: ScoringWeights
): number {
  const isSupport = type === "support";
  const oi = isSupport ? row.putOi : row.callOi;
  const changeOi = isSupport ? row.putChangeOi : row.callChangeOi;
  
  // Get all OI values for normalization
  const allOi = allRows.map(r => isSupport ? r.putOi : r.callOi);
  const maxOi = Math.max(...allOi, 1);
  const avgOi = allOi.reduce((s, v) => s + v, 0) / allOi.length;
  
  // Total OI score (normalized 0-100)
  const totalOiScore = (oi / maxOi) * 100;
  
  // Change in OI score
  const maxChange = Math.max(...allOi.map(v => v * 0.5), 1);
  const changeScore = changeOi > 0 ? Math.min(100, (changeOi / maxChange) * 100) : 0;
  
  // OI concentration vs neighbors
  const neighborOi = neighbors.map(n => isSupport ? n.putOi : n.callOi);
  const avgNeighborOi = neighborOi.length > 0 
    ? neighborOi.reduce((s, v) => s + v, 0) / neighborOi.length 
    : avgOi;
  const concentrationScore = avgNeighborOi > 0 
    ? Math.min(100, (oi / avgNeighborOi) * 50)
    : (oi > 0 ? 50 : 0);
  
  // Fresh writing score
  const freshWritingScore = oi > 0 && changeOi > 0 
    ? Math.min(100, (changeOi / oi) * 200)
    : 0;
  
  // Stability score (based on OI being above average)
  const stabilityScore = oi > avgOi ? 80 : (oi > avgOi * 0.5 ? 50 : 20);
  
  const raw =
    totalOiScore * weights.totalOi +
    changeScore * weights.changeInOi +
    concentrationScore * weights.oiConcentration +
    stabilityScore * weights.stability +
    freshWritingScore * weights.freshWriting;

  return Math.min(Math.max(Math.round(raw), 0), 100);
}

// ============================================================================
// STEP 5: PRICE CONFIRMATION ANALYSIS
// ============================================================================

function analyzePriceConfirmation(
  row: OptionChainRow,
  marketData: MarketData,
  spotPrice: number,
  zoneStart: number,
  zoneEnd: number,
  type: "support" | "resistance"
): PriceConfirmation {
  const isSupport = type === "support";
  
  const confirmation: PriceConfirmation = {
    rejectionCount: 0,
    bounceCount: 0,
    buyingPressure: 0,
    sellingPressure: 0,
    volumeConfirmation: false,
    liquiditySupport: false,
    priceAcceptance: false,
    exactLevel: row.strikePrice,
  };

  // Check if price is within or near the zone
  const priceInZone = spotPrice >= zoneStart && spotPrice <= zoneEnd;
  const priceNearZone = isSupport 
    ? spotPrice <= zoneEnd * 1.02
    : spotPrice >= zoneStart * 0.98;

  // Calculate bid/ask pressure
  const bidAskRatio = marketData.askQty > 0 
    ? marketData.bidQty / marketData.askQty 
    : (marketData.bidQty > 0 ? 10 : 1);

  const totalBuySellRatio = marketData.totalSellQty > 0
    ? marketData.totalBuyQty / marketData.totalSellQty
    : (marketData.totalBuyQty > 0 ? 10 : 1);

  confirmation.buyingPressure = Math.min(100, Math.max(0, Math.round(
    ((bidAskRatio - 1) / (CONFIG.BUYING_PRESSURE_RATIO - 1)) * 50 +
    ((totalBuySellRatio - 1) / (CONFIG.BUYING_PRESSURE_RATIO - 1)) * 50
  )));

  confirmation.sellingPressure = Math.min(100, Math.max(0, Math.round(
    ((1/bidAskRatio - 1) / (CONFIG.SELLING_PRESSURE_RATIO - 1)) * 50 +
    ((1/totalBuySellRatio - 1) / (CONFIG.SELLING_PRESSURE_RATIO - 1)) * 50
  )));

  // Liquidity support
  if (isSupport) {
    confirmation.liquiditySupport = bidAskRatio >= CONFIG.BUYING_PRESSURE_RATIO;
  } else {
    confirmation.liquiditySupport = (1/bidAskRatio) >= CONFIG.SELLING_PRESSURE_RATIO;
  }

  // Volume confirmation
  confirmation.volumeConfirmation = marketData.volume > 0;

  // Exact level detection
  if (priceInZone || priceNearZone) {
    if (isSupport) {
      // Use low of day or bid price if within zone
      if (marketData.low >= zoneStart && marketData.low <= zoneEnd) {
        confirmation.exactLevel = marketData.low;
        confirmation.bounceCount = 1;
      } else if (marketData.bidPrice >= zoneStart && marketData.bidPrice <= zoneEnd) {
        confirmation.exactLevel = marketData.bidPrice;
      } else {
        confirmation.exactLevel = zoneStart + (zoneEnd - zoneStart) * 0.3;
      }
    } else {
      // Use high of day or ask price if within zone
      if (marketData.high >= zoneStart && marketData.high <= zoneEnd) {
        confirmation.exactLevel = marketData.high;
        confirmation.rejectionCount = 1;
      } else if (marketData.askPrice >= zoneStart && marketData.askPrice <= zoneEnd) {
        confirmation.exactLevel = marketData.askPrice;
      } else {
        confirmation.exactLevel = zoneEnd - (zoneEnd - zoneStart) * 0.3;
      }
    }
  }

  confirmation.exactLevel = Math.round(confirmation.exactLevel * 100) / 100;

  return confirmation;
}

// ============================================================================
// STEP 6: CALCULATE CONFIDENCE
// ============================================================================

function calculateConfidence(
  strength: number,
  priceConfirmation: PriceConfirmation,
  type: "support" | "resistance"
): number {
  const weights = CONFIG.CONFIDENCE_WEIGHTS;
  const isSupport = type === "support";
  
  const oiConfidence = strength;
  
  let priceConfidence = 50;
  if (isSupport) {
    priceConfidence += priceConfirmation.bounceCount * 15;
    priceConfidence += priceConfirmation.buyingPressure * 0.3;
    priceConfidence -= priceConfirmation.sellingPressure * 0.2;
  } else {
    priceConfidence += priceConfirmation.rejectionCount * 15;
    priceConfidence += priceConfirmation.sellingPressure * 0.3;
    priceConfidence -= priceConfirmation.buyingPressure * 0.2;
  }
  priceConfidence = Math.min(100, Math.max(0, priceConfidence));
  
  const volumeConfidence = priceConfirmation.volumeConfirmation ? 80 : 40;
  const liquidityConfidence = priceConfirmation.liquiditySupport ? 90 : 50;
  
  const confidence = 
    oiConfidence * weights.optionChain +
    priceConfidence * weights.priceAction +
    volumeConfidence * weights.volume +
    liquidityConfidence * weights.liquidity;

  return Math.min(100, Math.max(0, Math.round(confidence)));
}

// ============================================================================
// STEP 7: DETECT IMMEDIATE SUPPORTS
// ============================================================================

function detectImmediateSupports(
  chain: OptionChainRow[],
  spotPrice: number,
  marketData: MarketData,
  weights: ScoringWeights
): SupportLevel[] {
  const { strikesBelow } = getImmediateStrikes(chain, spotPrice);
  
  if (strikesBelow.length === 0) return [];

  const supports: SupportLevel[] = [];
  const allRows = chain.filter(r => r.putOi > 0);

  for (let i = 0; i < strikesBelow.length; i++) {
    const row = strikesBelow[i];
    
    // Get neighbors (previous and next immediate support strikes)
    const neighbors: OptionChainRow[] = [];
    if (i > 0) neighbors.push(strikesBelow[i - 1]);
    if (i < strikesBelow.length - 1) neighbors.push(strikesBelow[i + 1]);
    
    // Calculate dynamic center and zone
    const { center, zoneStart, zoneEnd } = calculateDynamicCenterForStrike(
      row, neighbors, spotPrice, "support", marketData
    );
    
    // Calculate strength
    const strength = calculateStrikeStrength(row, allRows, neighbors, "support", weights);
    
    // Price confirmation
    const priceConfirmation = analyzePriceConfirmation(
      row, marketData, spotPrice, zoneStart, zoneEnd, "support"
    );
    
    // Calculate confidence
    const confidence = calculateConfidence(strength, priceConfirmation, "support");
    
    // Fresh writing concentration
    const freshWritingConcentration = row.putOi > 0 
      ? Math.round((Math.max(0, row.putChangeOi) / row.putOi) * 100)
      : 0;
    
    // Distance from spot
    const distanceFromSpot = Math.round((spotPrice - row.strikePrice) * 100) / 100;
    const distancePercent = Math.round((distanceFromSpot / spotPrice) * 10000) / 100;
    
    // Status
    const status = getSupportStatus(strength, row.putChangeOi);

    supports.push({
      level: i + 1,
      strike: row.strikePrice,
      center,
      zoneStart,
      zoneEnd,
      institutionalStrike: row.strikePrice,
      strength,
      confidence,
      status,
      putOi: row.putOi,
      changeInPutOi: row.putChangeOi,
      clusterStrikes: [row.strikePrice],
      freshWritingConcentration,
      priceConfirmation,
      distanceFromSpot,
      distancePercent,
      isImmediate: i === 0,
    });
  }

  return supports;
}

// ============================================================================
// STEP 8: DETECT IMMEDIATE RESISTANCES
// ============================================================================

function detectImmediateResistances(
  chain: OptionChainRow[],
  spotPrice: number,
  marketData: MarketData,
  weights: ScoringWeights
): ResistanceLevel[] {
  const { strikesAbove } = getImmediateStrikes(chain, spotPrice);
  
  if (strikesAbove.length === 0) return [];

  const resistances: ResistanceLevel[] = [];
  const allRows = chain.filter(r => r.callOi > 0);

  for (let i = 0; i < strikesAbove.length; i++) {
    const row = strikesAbove[i];
    
    // Get neighbors
    const neighbors: OptionChainRow[] = [];
    if (i > 0) neighbors.push(strikesAbove[i - 1]);
    if (i < strikesAbove.length - 1) neighbors.push(strikesAbove[i + 1]);
    
    // Calculate dynamic center and zone
    const { center, zoneStart, zoneEnd } = calculateDynamicCenterForStrike(
      row, neighbors, spotPrice, "resistance", marketData
    );
    
    // Calculate strength
    const strength = calculateStrikeStrength(row, allRows, neighbors, "resistance", weights);
    
    // Price confirmation
    const priceConfirmation = analyzePriceConfirmation(
      row, marketData, spotPrice, zoneStart, zoneEnd, "resistance"
    );
    
    // Calculate confidence
    const confidence = calculateConfidence(strength, priceConfirmation, "resistance");
    
    // Fresh writing concentration
    const freshWritingConcentration = row.callOi > 0 
      ? Math.round((Math.max(0, row.callChangeOi) / row.callOi) * 100)
      : 0;
    
    // Distance from spot
    const distanceFromSpot = Math.round((row.strikePrice - spotPrice) * 100) / 100;
    const distancePercent = Math.round((distanceFromSpot / spotPrice) * 10000) / 100;
    
    // Status
    const status = getResistanceStatus(strength, row.callChangeOi);

    resistances.push({
      level: i + 1,
      strike: row.strikePrice,
      center,
      zoneStart,
      zoneEnd,
      institutionalStrike: row.strikePrice,
      strength,
      confidence,
      status,
      callOi: row.callOi,
      changeInCallOi: row.callChangeOi,
      clusterStrikes: [row.strikePrice],
      freshWritingConcentration,
      priceConfirmation,
      distanceFromSpot,
      distancePercent,
      isImmediate: i === 0,
    });
  }

  return resistances;
}

// ============================================================================
// STEP 9: GENERATE ALERTS
// ============================================================================

function generateAlerts(
  supports: SupportLevel[],
  resistances: ResistanceLevel[],
  _chain: OptionChainRow[],
  _spotPrice: number
): Alert[] {
  const alerts: Alert[] = [];
  const now = new Date().toISOString();

  // Immediate support/resistance alerts
  const immSupport = supports.find(s => s.isImmediate);
  const immResistance = resistances.find(r => r.isImmediate);

  if (immSupport && immSupport.strength >= 70) {
    alerts.push({
      id: `imm-sup-${immSupport.strike}-${Date.now()}`,
      type: "Immediate Support",
      message: `Strong support at ₹${immSupport.center.toFixed(2)} (Strike: ₹${immSupport.strike}, ${immSupport.distancePercent}% below spot)`,
      severity: "success",
      timestamp: now,
    });
  }

  if (immResistance && immResistance.strength >= 70) {
    alerts.push({
      id: `imm-res-${immResistance.strike}-${Date.now()}`,
      type: "Immediate Resistance",
      message: `Strong resistance at ₹${immResistance.center.toFixed(2)} (Strike: ₹${immResistance.strike}, ${immResistance.distancePercent}% above spot)`,
      severity: "info",
      timestamp: now,
    });
  }

  // Fresh writing alerts for immediate levels
  for (const s of supports.slice(0, 2)) {
    if (s.freshWritingConcentration > 10) {
      alerts.push({
        id: `sup-fresh-${s.strike}-${Date.now()}`,
        type: "Put Writing at Support",
        message: `Fresh put writing (${s.freshWritingConcentration}%) at ₹${s.strike} - strengthening support`,
        severity: "success",
        timestamp: now,
      });
    }
    if (s.changeInPutOi < 0 && Math.abs(s.changeInPutOi) > s.putOi * 0.1) {
      alerts.push({
        id: `sup-unwind-${s.strike}-${Date.now()}`,
        type: "Put Unwinding",
        message: `Put unwinding at ₹${s.strike} support - weakening (OI: ${s.changeInPutOi.toLocaleString()})`,
        severity: "warning",
        timestamp: now,
      });
    }
  }

  for (const r of resistances.slice(0, 2)) {
    if (r.freshWritingConcentration > 10) {
      alerts.push({
        id: `res-fresh-${r.strike}-${Date.now()}`,
        type: "Call Writing at Resistance",
        message: `Fresh call writing (${r.freshWritingConcentration}%) at ₹${r.strike} - strengthening resistance`,
        severity: "info",
        timestamp: now,
      });
    }
    if (r.changeInCallOi < 0 && Math.abs(r.changeInCallOi) > r.callOi * 0.1) {
      alerts.push({
        id: `res-unwind-${r.strike}-${Date.now()}`,
        type: "Call Unwinding",
        message: `Call unwinding at ₹${r.strike} resistance - weakening (OI: ${r.changeInCallOi.toLocaleString()})`,
        severity: "warning",
        timestamp: now,
      });
    }
  }

  // Breakout/Breakdown risk
  if (immResistance && immResistance.strength < 40) {
    alerts.push({
      id: `breakout-risk-${Date.now()}`,
      type: "Breakout Probability",
      message: `Immediate resistance at ₹${immResistance.strike} is weak (${immResistance.strength}%) - breakout possible`,
      severity: "critical",
      timestamp: now,
    });
  }

  if (immSupport && immSupport.strength < 40) {
    alerts.push({
      id: `breakdown-risk-${Date.now()}`,
      type: "Breakdown Risk",
      message: `Immediate support at ₹${immSupport.strike} is weak (${immSupport.strength}%) - breakdown possible`,
      severity: "critical",
      timestamp: now,
    });
  }

  return alerts;
}

// ============================================================================
// STEP 10: CALCULATE MAX PAIN
// ============================================================================

function calculateMaxPain(chain: OptionChainRow[]): number {
  let minPain = Infinity;
  let maxPainStrike = chain[0]?.strikePrice ?? 0;

  for (const row of chain) {
    const strike = row.strikePrice;
    let totalPain = 0;

    for (const r of chain) {
      if (r.strikePrice < strike) {
        totalPain += (strike - r.strikePrice) * r.callOi;
      }
      if (r.strikePrice > strike) {
        totalPain += (r.strikePrice - strike) * r.putOi;
      }
    }

    if (totalPain < minPain) {
      minPain = totalPain;
      maxPainStrike = strike;
    }
  }

  return maxPainStrike;
}

// ============================================================================
// STEP 11: CALCULATE EXPECTED MOVE
// ============================================================================

function calculateExpectedMove(
  spotPrice: number,
  supports: SupportLevel[],
  resistances: ResistanceLevel[],
  chain: OptionChainRow[],
  pcr: number
): ExpectedMove {
  const nearestSupport = supports[0];
  const nearestResistance = resistances[0];

  // Upside calculations
  const upsideTarget = nearestResistance?.center ?? spotPrice * 1.02;
  const upsidePoints = Math.round((upsideTarget - spotPrice) * 100) / 100;
  const upsidePercent = Math.round((upsidePoints / spotPrice) * 10000) / 100;
  const upsideZoneStart = nearestResistance?.zoneStart ?? upsideTarget * 0.99;
  const upsideZoneEnd = nearestResistance?.zoneEnd ?? upsideTarget * 1.01;
  const resistanceStrength = nearestResistance?.strength ?? 50;
  const upsideProbability = Math.min(95, Math.max(5, 
    Math.round(100 - (resistanceStrength * 0.6) + (pcr > 1 ? 10 : -5))
  ));

  // Downside calculations
  const downsideTarget = nearestSupport?.center ?? spotPrice * 0.98;
  const downsidePoints = Math.round((spotPrice - downsideTarget) * 100) / 100;
  const downsidePercent = Math.round((downsidePoints / spotPrice) * 10000) / 100;
  const downsideZoneStart = nearestSupport?.zoneStart ?? downsideTarget * 0.99;
  const downsideZoneEnd = nearestSupport?.zoneEnd ?? downsideTarget * 1.01;
  const supportStrength = nearestSupport?.strength ?? 50;
  const downsideProbability = Math.min(95, Math.max(5,
    Math.round(100 - (supportStrength * 0.6) + (pcr < 1 ? 10 : -5))
  ));

  // Risk/Reward
  const risk = downsidePoints > 0 ? downsidePoints : 1;
  const reward = upsidePoints > 0 ? upsidePoints : 1;
  const riskRewardRatio = Math.round((reward / risk) * 100) / 100;
  
  let riskRewardLabel: string;
  if (riskRewardRatio >= 3) riskRewardLabel = "Excellent";
  else if (riskRewardRatio >= 2) riskRewardLabel = "Good";
  else if (riskRewardRatio >= 1.5) riskRewardLabel = "Fair";
  else if (riskRewardRatio >= 1) riskRewardLabel = "Neutral";
  else riskRewardLabel = "Unfavorable";

  // Trading range
  const rangeHigh = nearestResistance?.center ?? spotPrice * 1.02;
  const rangeLow = nearestSupport?.center ?? spotPrice * 0.98;
  const rangeWidth = Math.round((rangeHigh - rangeLow) * 100) / 100;
  const rangeWidthPercent = Math.round((rangeWidth / spotPrice) * 10000) / 100;

  // Bias determination
  let bias: "bullish" | "bearish" | "neutral";
  let biasStrength: number;
  let biasReason: string;

  const reasons: string[] = [];
  const biasScores = { bullish: 0, bearish: 0, neutral: 0 };

  // PCR bias
  if (pcr > 1.2) {
    biasScores.bullish += 30;
    reasons.push(`PCR ${pcr.toFixed(2)} bullish`);
  } else if (pcr < 0.8) {
    biasScores.bearish += 30;
    reasons.push(`PCR ${pcr.toFixed(2)} bearish`);
  } else {
    biasScores.neutral += 20;
  }

  // Support vs Resistance strength
  if (supportStrength > resistanceStrength + 15) {
    biasScores.bullish += 25;
    reasons.push("Support stronger");
  } else if (resistanceStrength > supportStrength + 15) {
    biasScores.bearish += 25;
    reasons.push("Resistance stronger");
  } else {
    biasScores.neutral += 15;
  }

  // Fresh writing comparison
  const supportFresh = nearestSupport?.freshWritingConcentration ?? 0;
  const resistanceFresh = nearestResistance?.freshWritingConcentration ?? 0;
  if (supportFresh > resistanceFresh + 5) {
    biasScores.bullish += 20;
    reasons.push("More put writing");
  } else if (resistanceFresh > supportFresh + 5) {
    biasScores.bearish += 20;
    reasons.push("More call writing");
  }

  // Distance bias
  const distToSupport = nearestSupport?.distanceFromSpot ?? spotPrice * 0.02;
  const distToResistance = nearestResistance?.distanceFromSpot ?? spotPrice * 0.02;
  if (distToSupport < distToResistance * 0.7) {
    biasScores.bullish += 15;
    reasons.push("Near support");
  } else if (distToResistance < distToSupport * 0.7) {
    biasScores.bearish += 15;
    reasons.push("Near resistance");
  }

  if (biasScores.bullish > biasScores.bearish && biasScores.bullish > biasScores.neutral) {
    bias = "bullish";
    biasStrength = biasScores.bullish;
  } else if (biasScores.bearish > biasScores.bullish && biasScores.bearish > biasScores.neutral) {
    bias = "bearish";
    biasStrength = biasScores.bearish;
  } else {
    bias = "neutral";
    biasStrength = biasScores.neutral;
  }

  biasReason = reasons.length > 0 ? reasons.join(", ") : "Mixed signals";

  // Max Pain
  const maxPainStrike = calculateMaxPain(chain);
  const distanceToMaxPain = Math.round((maxPainStrike - spotPrice) * 100) / 100;
  const distanceToMaxPainPercent = Math.round((distanceToMaxPain / spotPrice) * 10000) / 100;

  return {
    upsideTarget: Math.round(upsideTarget * 100) / 100,
    upsidePoints,
    upsidePercent,
    upsideZoneStart: Math.round(upsideZoneStart * 100) / 100,
    upsideZoneEnd: Math.round(upsideZoneEnd * 100) / 100,
    upsideProbability,
    
    downsideTarget: Math.round(downsideTarget * 100) / 100,
    downsidePoints,
    downsidePercent,
    downsideZoneStart: Math.round(downsideZoneStart * 100) / 100,
    downsideZoneEnd: Math.round(downsideZoneEnd * 100) / 100,
    downsideProbability,
    
    riskRewardRatio,
    riskRewardLabel,
    
    rangeHigh: Math.round(rangeHigh * 100) / 100,
    rangeLow: Math.round(rangeLow * 100) / 100,
    rangeWidth,
    rangeWidthPercent,
    
    bias,
    biasStrength,
    biasReason,
    
    maxPainStrike,
    distanceToMaxPain,
    distanceToMaxPainPercent,
  };
}

// ============================================================================
// MAIN EXPORT FUNCTION
// ============================================================================

export function analyzeOptionChain(
  rawData: UpstoxOptionChainRow[],
  symbol: string,
  supportWeights: ScoringWeights = DEFAULT_SUPPORT_WEIGHTS,
  resistanceWeights: ScoringWeights = DEFAULT_RESISTANCE_WEIGHTS,
  marketData?: MarketData
): StockAnalysis {
  if (!rawData || rawData.length === 0) {
    throw new Error("No option chain data available");
  }

  const spotPrice = rawData[0].underlying_spot_price;
  const expiryDate = rawData[0].expiry;
  const chain = buildOptionChainRows(rawData, spotPrice);

  const atmRow = chain.find(r => r.isAtm);
  const atmStrike = atmRow?.strikePrice ?? spotPrice;

  // Default market data if not provided
  const mktData: MarketData = marketData ?? {
    ltp: spotPrice,
    open: spotPrice,
    high: spotPrice,
    low: spotPrice,
    close: spotPrice,
    volume: 0,
    bidPrice: spotPrice * 0.999,
    askPrice: spotPrice * 1.001,
    bidQty: 0,
    askQty: 0,
    totalBuyQty: 0,
    totalSellQty: 0,
  };

  // Detect IMMEDIATE supports and resistances
  const supports = detectImmediateSupports(chain, spotPrice, mktData, supportWeights);
  const resistances = detectImmediateResistances(chain, spotPrice, mktData, resistanceWeights);
  const alerts = generateAlerts(supports, resistances, chain, spotPrice);

  const totalCallOi = chain.reduce((s, r) => s + r.callOi, 0);
  const totalPutOi = chain.reduce((s, r) => s + r.putOi, 0);
  const totalCallChangeOi = chain.reduce((s, r) => s + r.callChangeOi, 0);
  const totalPutChangeOi = chain.reduce((s, r) => s + r.putChangeOi, 0);
  const pcr = totalCallOi > 0 ? totalPutOi / totalCallOi : 0;

  // Calculate expected move
  const expectedMove = calculateExpectedMove(spotPrice, supports, resistances, chain, pcr);

  return {
    symbol,
    currentPrice: spotPrice,
    priceChange: 0,
    priceChangePercent: 0,
    lastUpdated: new Date().toISOString(),
    marketStatus: isMarketOpen() ? "Market Open" : "Market Closed",
    optionChain: chain,
    supports,
    resistances,
    alerts,
    pcr: Math.round(pcr * 100) / 100,
    atmStrike,
    totalCallOi,
    totalPutOi,
    totalCallChangeOi,
    totalPutChangeOi,
    expiryDate,
    expectedMove,
  };
}

function isMarketOpen(): boolean {
  const now = new Date();
  const ist = new Date(now.toLocaleString("en-US", { timeZone: "Asia/Kolkata" }));
  const day = ist.getDay();
  const hours = ist.getHours();
  const minutes = ist.getMinutes();
  const timeInMins = hours * 60 + minutes;
  if (day === 0 || day === 6) return false;
  return timeInMins >= 555 && timeInMins <= 930;
}
