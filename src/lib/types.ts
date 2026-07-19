export interface UpstoxMarketData {
  ltp: number;
  volume: number;
  oi: number;
  close_price: number;
  bid_price: number;
  bid_qty: number;
  ask_price: number;
  ask_qty: number;
  prev_oi: number;
}

export interface UpstoxOptionGreeks {
  vega: number;
  theta: number;
  gamma: number;
  delta: number;
  iv: number;
  pop: number;
}

export interface UpstoxOptionData {
  instrument_key: string;
  market_data: UpstoxMarketData;
  option_greeks: UpstoxOptionGreeks;
}

export interface UpstoxOptionChainRow {
  expiry: string;
  pcr: number;
  strike_price: number;
  underlying_key: string;
  underlying_spot_price: number;
  call_options: UpstoxOptionData;
  put_options: UpstoxOptionData;
}

export interface OptionChainRow {
  strikePrice: number;
  callOi: number;
  putOi: number;
  callChangeOi: number;
  putChangeOi: number;
  callLtp: number;
  putLtp: number;
  callVolume: number;
  putVolume: number;
  callIv: number;
  putIv: number;
  pcr: number;
  isAtm: boolean;
}

export interface SupportLevel {
  level: number;
  strike: number;
  center: number;
  zoneStart: number;
  zoneEnd: number;
  institutionalStrike: number;
  strength: number;
  confidence: number;
  status: string;
  putOi: number;
  changeInPutOi: number;
  clusterStrikes: number[];
  freshWritingConcentration: number;
  priceConfirmation: PriceConfirmation;
  distanceFromSpot: number;
  distancePercent: number;
  isImmediate: boolean;
}

export interface ResistanceLevel {
  level: number;
  strike: number;
  center: number;
  zoneStart: number;
  zoneEnd: number;
  institutionalStrike: number;
  strength: number;
  confidence: number;
  status: string;
  callOi: number;
  changeInCallOi: number;
  clusterStrikes: number[];
  freshWritingConcentration: number;
  priceConfirmation: PriceConfirmation;
  distanceFromSpot: number;
  distancePercent: number;
  isImmediate: boolean;
}

export interface PriceConfirmation {
  rejectionCount: number;
  bounceCount: number;
  buyingPressure: number;
  sellingPressure: number;
  volumeConfirmation: boolean;
  liquiditySupport: boolean;
  priceAcceptance: boolean;
  exactLevel: number;
}

export interface MarketData {
  ltp: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  bidPrice: number;
  askPrice: number;
  bidQty: number;
  askQty: number;
  totalBuyQty: number;
  totalSellQty: number;
}

export interface ExpectedMove {
  // Upside (to resistance)
  upsideTarget: number;
  upsidePoints: number;
  upsidePercent: number;
  upsideZoneStart: number;
  upsideZoneEnd: number;
  upsideProbability: number;
  
  // Downside (to support)
  downsideTarget: number;
  downsidePoints: number;
  downsidePercent: number;
  downsideZoneStart: number;
  downsideZoneEnd: number;
  downsideProbability: number;
  
  // Risk/Reward
  riskRewardRatio: number;
  riskRewardLabel: string;
  
  // Trading Range
  rangeHigh: number;
  rangeLow: number;
  rangeWidth: number;
  rangeWidthPercent: number;
  
  // Bias
  bias: "bullish" | "bearish" | "neutral";
  biasStrength: number;
  biasReason: string;
  
  // Max Pain (if calculable from OI)
  maxPainStrike: number;
  distanceToMaxPain: number;
  distanceToMaxPainPercent: number;
}

export interface Alert {
  id: string;
  type: string;
  message: string;
  severity: "info" | "warning" | "critical" | "success";
  timestamp: string;
}

export interface StockAnalysis {
  symbol: string;
  currentPrice: number;
  priceChange: number;
  priceChangePercent: number;
  lastUpdated: string;
  marketStatus: string;
  optionChain: OptionChainRow[];
  supports: SupportLevel[];
  resistances: ResistanceLevel[];
  alerts: Alert[];
  pcr: number;
  atmStrike: number;
  totalCallOi: number;
  totalPutOi: number;
  totalCallChangeOi: number;
  totalPutChangeOi: number;
  expiryDate: string;
  expectedMove: ExpectedMove;
}

export interface ScoringWeights {
  totalOi: number;
  changeInOi: number;
  oiConcentration: number;
  stability: number;
  freshWriting: number;
}

export interface FnoStock {
  symbol: string;
  name: string;
  instrumentKey: string;
}
