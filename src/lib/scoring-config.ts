import type { ScoringWeights } from "./types";

export const DEFAULT_SUPPORT_WEIGHTS: ScoringWeights = {
  totalOi: 0.35,
  changeInOi: 0.25,
  oiConcentration: 0.20,
  stability: 0.10,
  freshWriting: 0.10,
};

export const DEFAULT_RESISTANCE_WEIGHTS: ScoringWeights = {
  totalOi: 0.35,
  changeInOi: 0.25,
  oiConcentration: 0.20,
  stability: 0.10,
  freshWriting: 0.10,
};

export function getSupportStatus(strength: number, changeInOi: number, prevStrength?: number): string {
  if (strength >= 85) {
    if (changeInOi > 0) return "Strong Support";
    return "Stable Support";
  }
  if (strength >= 70) {
    if (changeInOi > 0) return "Support Strengthening";
    if (changeInOi < 0) return "Support Weakening";
    return "Stable Support";
  }
  if (strength >= 50) {
    if (changeInOi < 0) return "Support Weakening";
    return "Stable Support";
  }
  if (strength >= 30) {
    return "Support Breakdown Risk";
  }
  return "Broken Support";
}

export function getResistanceStatus(strength: number, changeInOi: number, prevStrength?: number): string {
  if (strength >= 85) {
    if (changeInOi > 0) return "Strong Resistance";
    return "Stable Resistance";
  }
  if (strength >= 70) {
    if (changeInOi > 0) return "Resistance Strengthening";
    if (changeInOi < 0) return "Resistance Weakening";
    return "Stable Resistance";
  }
  if (strength >= 50) {
    if (changeInOi < 0) return "Breakout Probability Increasing";
    return "Stable Resistance";
  }
  if (strength >= 30) {
    return "Resistance Weakening";
  }
  return "Broken Resistance";
}
