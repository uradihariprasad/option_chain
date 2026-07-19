"use client";

import type { ExpectedMove } from "@/lib/types";

interface ExpectedMovePanelProps {
  expectedMove: ExpectedMove;
  currentPrice: number;
}

function getBiasColor(bias: string): string {
  if (bias === "bullish") return "text-green-400";
  if (bias === "bearish") return "text-red-400";
  return "text-yellow-400";
}

function getBiasBg(bias: string): string {
  if (bias === "bullish") return "bg-green-500/20 border-green-500/30";
  if (bias === "bearish") return "bg-red-500/20 border-red-500/30";
  return "bg-yellow-500/20 border-yellow-500/30";
}

function getRRColor(ratio: number): string {
  if (ratio >= 2) return "text-green-400";
  if (ratio >= 1.5) return "text-blue-400";
  if (ratio >= 1) return "text-yellow-400";
  return "text-red-400";
}

export default function ExpectedMovePanel({ expectedMove, currentPrice }: ExpectedMovePanelProps) {
  const {
    upsideTarget, upsidePoints, upsidePercent, upsideZoneStart, upsideZoneEnd, upsideProbability,
    downsideTarget, downsidePoints, downsidePercent, downsideZoneStart, downsideZoneEnd, downsideProbability,
    riskRewardRatio, riskRewardLabel,
    rangeHigh, rangeLow, rangeWidth, rangeWidthPercent,
    bias, biasStrength, biasReason,
    maxPainStrike, distanceToMaxPain, distanceToMaxPainPercent,
  } = expectedMove;

  const pricePosition = rangeHigh !== rangeLow
    ? ((currentPrice - rangeLow) / (rangeHigh - rangeLow)) * 100
    : 50;
  const maxPainPosition = rangeHigh !== rangeLow
    ? ((maxPainStrike - rangeLow) / (rangeHigh - rangeLow)) * 100
    : 50;

  return (
    <div className="bg-[#111827] border border-[#1e293b] rounded-xl overflow-hidden">
      {/* Header */}
      <div className="px-3 sm:px-4 py-2 sm:py-3 border-b border-[#1e293b] bg-gradient-to-r from-blue-500/10 to-purple-500/10">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="text-base sm:text-lg">📊</span>
            <h3 className="text-xs sm:text-sm font-semibold text-white">Expected Move</h3>
          </div>
          <div className={`px-2 sm:px-3 py-0.5 sm:py-1 rounded-full border ${getBiasBg(bias)}`}>
            <span className={`text-[10px] sm:text-xs font-bold uppercase ${getBiasColor(bias)}`}>{bias} ({biasStrength}%)</span>
          </div>
        </div>
      </div>

      {/* Trading Range Visualization */}
      <div className="p-3 sm:p-4 border-b border-[#1e293b]">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[10px] sm:text-xs uppercase tracking-wider text-gray-500">Expected Range</span>
          <span className="text-[10px] sm:text-xs text-gray-400">₹{rangeWidth.toFixed(0)} ({rangeWidthPercent}%)</span>
        </div>
        <div className="relative h-10 sm:h-12 bg-[#0a0e17] rounded-lg overflow-hidden mb-2">
          <div className="absolute inset-y-0 bg-green-500/20 border-l-2 border-green-500" style={{ left: "0%", width: `${Math.min(100, ((downsideZoneEnd - rangeLow) / (rangeHigh - rangeLow)) * 100)}%` }} />
          <div className="absolute inset-y-0 bg-red-500/20 border-r-2 border-red-500" style={{ right: "0%", width: `${Math.min(100, ((rangeHigh - upsideZoneStart) / (rangeHigh - rangeLow)) * 100)}%` }} />
          <div className="absolute top-0 bottom-0 w-0.5 bg-yellow-500" style={{ left: `${Math.min(100, Math.max(0, maxPainPosition))}%` }}>
            <div className="absolute -top-0.5 left-1/2 -translate-x-1/2 w-1.5 h-1.5 sm:w-2 sm:h-2 bg-yellow-500 rounded-full" />
          </div>
          <div className="absolute top-0 bottom-0 w-1 bg-blue-500 z-10" style={{ left: `${Math.min(100, Math.max(0, pricePosition))}%` }}>
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-3 h-3 sm:w-4 sm:h-4 bg-blue-500 rounded-full border-2 border-white shadow-lg" />
          </div>
          <div className="absolute bottom-0.5 left-1 text-[8px] sm:text-[10px] text-green-400 font-medium">₹{rangeLow.toFixed(0)}</div>
          <div className="absolute bottom-0.5 right-1 text-[8px] sm:text-[10px] text-red-400 font-medium">₹{rangeHigh.toFixed(0)}</div>
        </div>
        <div className="flex items-center justify-center gap-3 sm:gap-4 text-[8px] sm:text-[10px]">
          <div className="flex items-center gap-1"><div className="w-2 h-2 sm:w-3 sm:h-3 bg-blue-500 rounded-full" /><span className="text-gray-400">CMP ₹{currentPrice.toFixed(0)}</span></div>
          <div className="flex items-center gap-1"><div className="w-2 h-2 sm:w-3 sm:h-3 bg-yellow-500 rounded-full" /><span className="text-gray-400">MaxPain ₹{maxPainStrike}</span></div>
        </div>
      </div>

      {/* Upside / Downside */}
      <div className="grid grid-cols-2 divide-x divide-[#1e293b]">
        <div className="p-3 sm:p-4">
          <div className="flex items-center gap-1 mb-2"><span className="text-green-400 text-sm sm:text-lg">↑</span><span className="text-[10px] sm:text-xs font-semibold text-gray-400 uppercase">Upside</span></div>
          <div className="text-lg sm:text-2xl font-bold text-green-400 mb-0.5">₹{upsideTarget.toFixed(2)}</div>
          <div className="flex items-center gap-1 sm:gap-2 mb-1 flex-wrap">
            <span className="text-xs sm:text-sm text-green-400">+₹{upsidePoints.toFixed(2)}</span>
            <span className="text-[10px] sm:text-xs text-green-400/70">(+{upsidePercent}%)</span>
          </div>
          <div className="text-[8px] sm:text-[10px] text-gray-500 mb-1.5">Zone: ₹{upsideZoneStart.toFixed(0)} - ₹{upsideZoneEnd.toFixed(0)}</div>
          <div className="flex items-center gap-1">
            <div className="flex-1 h-1 sm:h-1.5 bg-[#0a0e17] rounded-full overflow-hidden"><div className="h-full bg-gradient-to-r from-green-600 to-green-400 rounded-full" style={{ width: `${100 - upsideProbability}%` }} /></div>
            <span className="text-[8px] sm:text-[10px] text-gray-500">{100 - upsideProbability}%</span>
          </div>
        </div>
        <div className="p-3 sm:p-4">
          <div className="flex items-center gap-1 mb-2"><span className="text-red-400 text-sm sm:text-lg">↓</span><span className="text-[10px] sm:text-xs font-semibold text-gray-400 uppercase">Downside</span></div>
          <div className="text-lg sm:text-2xl font-bold text-red-400 mb-0.5">₹{downsideTarget.toFixed(2)}</div>
          <div className="flex items-center gap-1 sm:gap-2 mb-1 flex-wrap">
            <span className="text-xs sm:text-sm text-red-400">-₹{downsidePoints.toFixed(2)}</span>
            <span className="text-[10px] sm:text-xs text-red-400/70">(-{downsidePercent}%)</span>
          </div>
          <div className="text-[8px] sm:text-[10px] text-gray-500 mb-1.5">Zone: ₹{downsideZoneStart.toFixed(0)} - ₹{downsideZoneEnd.toFixed(0)}</div>
          <div className="flex items-center gap-1">
            <div className="flex-1 h-1 sm:h-1.5 bg-[#0a0e17] rounded-full overflow-hidden"><div className="h-full bg-gradient-to-r from-green-600 to-green-400 rounded-full" style={{ width: `${100 - downsideProbability}%` }} /></div>
            <span className="text-[8px] sm:text-[10px] text-gray-500">{100 - downsideProbability}%</span>
          </div>
        </div>
      </div>

      {/* R:R + Max Pain */}
      <div className="grid grid-cols-2 divide-x divide-[#1e293b] border-t border-[#1e293b]">
        <div className="p-3 sm:p-4">
          <div className="text-[10px] uppercase tracking-wider text-gray-500 mb-1">Risk/Reward</div>
          <div className="flex items-baseline gap-1 sm:gap-2 flex-wrap">
            <span className={`text-lg sm:text-2xl font-bold ${getRRColor(riskRewardRatio)}`}>1:{riskRewardRatio.toFixed(2)}</span>
            <span className={`text-[10px] sm:text-xs px-1.5 py-0.5 rounded ${getRRColor(riskRewardRatio)} bg-black/30`}>{riskRewardLabel}</span>
          </div>
        </div>
        <div className="p-3 sm:p-4">
          <div className="text-[10px] uppercase tracking-wider text-gray-500 mb-1">Max Pain</div>
          <span className="text-lg sm:text-2xl font-bold text-yellow-400">₹{maxPainStrike.toLocaleString()}</span>
          <p className={`text-[10px] sm:text-xs mt-0.5 ${distanceToMaxPain >= 0 ? "text-green-400" : "text-red-400"}`}>
            {distanceToMaxPain >= 0 ? "↑" : "↓"} ₹{Math.abs(distanceToMaxPain).toFixed(0)} ({Math.abs(distanceToMaxPainPercent)}%)
          </p>
        </div>
      </div>

      {/* Bias */}
      <div className="px-3 sm:px-4 py-2 sm:py-3 border-t border-[#1e293b] bg-[#0a0e17]/50">
        <span className="text-[10px] uppercase tracking-wider text-gray-500">Bias: </span>
        <span className="text-[10px] sm:text-xs text-gray-400">{biasReason}</span>
      </div>
    </div>
  );
}
