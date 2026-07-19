"use client";

import type { SupportLevel, ResistanceLevel } from "@/lib/types";

interface SupportResistancePanelProps {
  type: "support" | "resistance";
  levels: SupportLevel[] | ResistanceLevel[];
  spotPrice: number;
}

function getStatusColor(status: string): string {
  const s = status.toLowerCase();
  if (s.includes("strong")) return "text-green-400";
  if (s.includes("strengthening")) return "text-green-400";
  if (s.includes("stable")) return "text-blue-400";
  if (s.includes("weakening")) return "text-yellow-400";
  if (s.includes("breakdown") || s.includes("breakout")) return "text-orange-400";
  if (s.includes("broken")) return "text-red-400";
  return "text-gray-400";
}

function getStrengthColor(strength: number): string {
  if (strength >= 80) return "text-green-400";
  if (strength >= 60) return "text-blue-400";
  if (strength >= 40) return "text-yellow-400";
  if (strength >= 20) return "text-orange-400";
  return "text-red-400";
}

function getStrengthBg(strength: number): string {
  if (strength >= 80) return "bg-green-500";
  if (strength >= 60) return "bg-blue-500";
  if (strength >= 40) return "bg-yellow-500";
  if (strength >= 20) return "bg-orange-500";
  return "bg-red-500";
}

export default function SupportResistancePanel({
  type,
  levels,
  spotPrice,
}: SupportResistancePanelProps) {
  const isSupport = type === "support";
  const title = isSupport ? "Immediate Support Levels" : "Immediate Resistance Levels";
  const headerColor = isSupport ? "text-green-400" : "text-red-400";
  const headerBg = isSupport ? "bg-green-500/10" : "bg-red-500/10";
  const icon = isSupport ? "↓" : "↑";
  const accentColor = isSupport ? "green" : "red";

  return (
    <div className="bg-[#111827] border border-[#1e293b] rounded-xl overflow-hidden">
      {/* Header */}
      <div className={`px-4 py-3 border-b border-[#1e293b] ${headerBg}`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className={`text-lg ${headerColor}`}>{icon}</span>
            <h3 className="text-sm font-semibold text-white">{title}</h3>
          </div>
          <span className="text-xs text-gray-400">
            {levels.length} strikes
          </span>
        </div>
      </div>

      {/* Levels */}
      <div className="divide-y divide-[#1e293b]/50">
        {levels.length === 0 ? (
          <p className="text-sm text-gray-500 text-center py-8">
            No {type} levels detected
          </p>
        ) : (
          levels.map((level, idx) => {
            const isS = "putOi" in level;
            const oi = isS
              ? (level as SupportLevel).putOi
              : (level as ResistanceLevel).callOi;
            const changeOi = isS
              ? (level as SupportLevel).changeInPutOi
              : (level as ResistanceLevel).changeInCallOi;
            
            const isFirst = idx === 0;
            const bgClass = isFirst 
              ? (isSupport ? 'bg-green-500/5' : 'bg-red-500/5')
              : '';

            return (
              <div key={level.strike} className={`p-4 ${bgClass}`}>
                {/* Strike Label */}
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    {isFirst && (
                      <span className={`text-[10px] uppercase tracking-wider px-2 py-0.5 rounded bg-${accentColor}-500/20 text-${accentColor}-400 font-bold`}>
                        Immediate
                      </span>
                    )}
                    <span className="text-xs text-gray-500">
                      {isSupport ? 'S' : 'R'}{level.level}
                    </span>
                  </div>
                  <span className={`text-xs ${level.distancePercent > 0 ? (isSupport ? 'text-red-400' : 'text-green-400') : 'text-gray-400'}`}>
                    {isSupport ? '-' : '+'}{level.distancePercent}% from spot
                  </span>
                </div>

                {/* Main Strike + Dynamic Center */}
                <div className="grid grid-cols-2 gap-4 mb-3">
                  {/* Strike Price */}
                  <div className="bg-[#0a0e17] rounded-lg p-3">
                    <span className="text-[10px] uppercase tracking-wider text-gray-500 block mb-1">
                      Strike
                    </span>
                    <span className="text-xl font-bold text-yellow-400">
                      ₹{level.strike.toLocaleString()}
                    </span>
                  </div>
                  
                  {/* Dynamic Center */}
                  <div className="bg-[#0a0e17] rounded-lg p-3">
                    <span className="text-[10px] uppercase tracking-wider text-gray-500 block mb-1">
                      Dynamic Level
                    </span>
                    <span className={`text-xl font-bold ${isSupport ? 'text-green-400' : 'text-red-400'}`}>
                      ₹{level.center.toFixed(2)}
                    </span>
                  </div>
                </div>

                {/* Zone */}
                <div className="mb-3">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] uppercase tracking-wider text-gray-500">
                      Zone
                    </span>
                    <span className="text-xs text-gray-400">
                      ₹{level.zoneStart.toFixed(0)} - ₹{level.zoneEnd.toFixed(0)}
                    </span>
                  </div>
                  <div className="h-2 bg-[#0a0e17] rounded-full overflow-hidden relative">
                    {/* Zone fill */}
                    <div 
                      className={`absolute inset-y-0 rounded-full ${isSupport ? 'bg-green-500/30' : 'bg-red-500/30'}`}
                      style={{ left: '10%', right: '10%' }}
                    />
                    {/* Center marker */}
                    <div 
                      className={`absolute top-1/2 w-2 h-2 rounded-full -translate-y-1/2 ${isSupport ? 'bg-green-400' : 'bg-red-400'}`}
                      style={{ 
                        left: `${((level.center - level.zoneStart) / (level.zoneEnd - level.zoneStart)) * 80 + 10}%`,
                      }}
                    />
                  </div>
                </div>

                {/* Strength + Confidence */}
                <div className="grid grid-cols-2 gap-3 mb-3">
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[10px] uppercase tracking-wider text-gray-500">
                        Strength
                      </span>
                      <span className={`text-sm font-bold ${getStrengthColor(level.strength)}`}>
                        {level.strength}%
                      </span>
                    </div>
                    <div className="h-1.5 bg-[#0a0e17] rounded-full overflow-hidden">
                      <div 
                        className={`h-full rounded-full ${getStrengthBg(level.strength)}`}
                        style={{ width: `${level.strength}%` }}
                      />
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[10px] uppercase tracking-wider text-gray-500">
                        Confidence
                      </span>
                      <span className={`text-sm font-bold ${getStrengthColor(level.confidence)}`}>
                        {level.confidence}%
                      </span>
                    </div>
                    <div className="h-1.5 bg-[#0a0e17] rounded-full overflow-hidden">
                      <div 
                        className={`h-full rounded-full ${getStrengthBg(level.confidence)}`}
                        style={{ width: `${level.confidence}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* OI Data */}
                <div className="grid grid-cols-3 gap-2 mb-3 text-center">
                  <div className="bg-[#0a0e17] rounded-lg py-2">
                    <span className="text-[10px] text-gray-500 block">
                      {isSupport ? 'Put OI' : 'Call OI'}
                    </span>
                    <span className={`text-sm font-semibold ${isSupport ? 'text-green-400' : 'text-red-400'}`}>
                      {oi.toLocaleString()}
                    </span>
                  </div>
                  <div className="bg-[#0a0e17] rounded-lg py-2">
                    <span className="text-[10px] text-gray-500 block">Change</span>
                    <span className={`text-sm font-semibold ${changeOi >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                      {changeOi >= 0 ? '+' : ''}{changeOi.toLocaleString()}
                    </span>
                  </div>
                  <div className="bg-[#0a0e17] rounded-lg py-2">
                    <span className="text-[10px] text-gray-500 block">Fresh</span>
                    <span className={`text-sm font-semibold ${level.freshWritingConcentration > 10 ? 'text-green-400' : 'text-gray-400'}`}>
                      {level.freshWritingConcentration}%
                    </span>
                  </div>
                </div>

                {/* Status */}
                <div className="flex items-center justify-between">
                  <span className={`text-xs font-semibold px-2 py-1 rounded ${getStatusColor(level.status)} bg-black/30`}>
                    {level.status}
                  </span>
                  
                  {/* Price confirmation badges */}
                  <div className="flex items-center gap-1">
                    {level.priceConfirmation?.bounceCount > 0 && (
                      <span className="text-[10px] px-1.5 py-0.5 bg-green-500/20 text-green-400 rounded">
                        Bounce
                      </span>
                    )}
                    {level.priceConfirmation?.rejectionCount > 0 && (
                      <span className="text-[10px] px-1.5 py-0.5 bg-red-500/20 text-red-400 rounded">
                        Reject
                      </span>
                    )}
                    {level.priceConfirmation?.liquiditySupport && (
                      <span className="text-[10px] px-1.5 py-0.5 bg-blue-500/20 text-blue-400 rounded">
                        Liq ✓
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
