"use client";

import type { OptionChainRow } from "@/lib/types";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine, CartesianGrid,
} from "recharts";

interface OIChartProps {
  chain: OptionChainRow[];
  spotPrice: number;
  fullWidth?: boolean;
}

function formatLargeNum(n: number): string {
  if (Math.abs(n) >= 10000000) return (n / 10000000).toFixed(1) + "Cr";
  if (Math.abs(n) >= 100000) return (n / 100000).toFixed(1) + "L";
  if (Math.abs(n) >= 1000) return (n / 1000).toFixed(0) + "K";
  return n.toString();
}

interface TooltipPayloadItem { name: string; value: number; color: string; }

function CustomTooltip({ active, payload, label }: { active?: boolean; payload?: TooltipPayloadItem[]; label?: string }) {
  if (!active || !payload) return null;
  return (
    <div className="bg-[#1a2332] border border-[#2d3a4e] rounded-lg p-2 sm:p-3 shadow-xl text-xs">
      <p className="text-white font-semibold mb-1">Strike: ₹{label}</p>
      {payload.map((entry, idx) => (
        <p key={idx} style={{ color: entry.color }}>{entry.name}: {entry.value.toLocaleString()}</p>
      ))}
    </div>
  );
}

export default function OIChart({ chain, spotPrice }: OIChartProps) {
  const filtered = chain.filter((r) => r.callOi > 0 || r.putOi > 0).sort((a, b) => a.strikePrice - b.strikePrice);
  if (filtered.length === 0) return <div className="bg-[#111827] border border-[#1e293b] rounded-xl p-8 text-center text-gray-500 text-sm">No OI data</div>;

  const oiData = filtered.map((r) => ({ strike: r.strikePrice.toString(), callOi: r.callOi, putOi: r.putOi, callChangeOi: r.callChangeOi, putChangeOi: r.putChangeOi }));
  const changeData = filtered.filter((r) => r.callChangeOi !== 0 || r.putChangeOi !== 0).map((r) => ({ strike: r.strikePrice.toString(), callChangeOi: r.callChangeOi, putChangeOi: r.putChangeOi }));

  const closestStrike = filtered.reduce((prev, curr) => Math.abs(curr.strikePrice - spotPrice) < Math.abs(prev.strikePrice - spotPrice) ? curr : prev);
  const spotLabel = closestStrike.strikePrice.toString();

  return (
    <div className="space-y-3 sm:space-y-4">
      <div className="bg-[#111827] border border-[#1e293b] rounded-xl p-3 sm:p-4">
        <h3 className="text-xs sm:text-sm font-semibold text-white mb-1">OI Distribution</h3>
        <p className="text-[10px] sm:text-xs text-gray-500 mb-3">Call OI (Red) vs Put OI (Green)</p>
        <div className="w-full" style={{ height: "clamp(200px, 40vw, 300px)" }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={oiData} barGap={0} barCategoryGap="20%">
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="strike" tick={{ fontSize: 9, fill: "#64748b" }} interval="preserveStartEnd" angle={-45} textAnchor="end" height={45} />
              <YAxis tick={{ fontSize: 9, fill: "#64748b" }} tickFormatter={formatLargeNum} width={45} />
              <Tooltip content={<CustomTooltip />} />
              <ReferenceLine x={spotLabel} stroke="#f59e0b" strokeWidth={2} strokeDasharray="5 5" />
              <Bar dataKey="callOi" name="Call OI" fill="#ef4444" radius={[2, 2, 0, 0]} />
              <Bar dataKey="putOi" name="Put OI" fill="#10b981" radius={[2, 2, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {changeData.length > 0 && (
        <div className="bg-[#111827] border border-[#1e293b] rounded-xl p-3 sm:p-4">
          <h3 className="text-xs sm:text-sm font-semibold text-white mb-1">Change in OI</h3>
          <p className="text-[10px] sm:text-xs text-gray-500 mb-3">Today&apos;s Change: Call vs Put</p>
          <div className="w-full" style={{ height: "clamp(180px, 35vw, 250px)" }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={changeData} barGap={0} barCategoryGap="20%">
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="strike" tick={{ fontSize: 9, fill: "#64748b" }} interval="preserveStartEnd" angle={-45} textAnchor="end" height={45} />
                <YAxis tick={{ fontSize: 9, fill: "#64748b" }} tickFormatter={formatLargeNum} width={45} />
                <Tooltip content={<CustomTooltip />} />
                <ReferenceLine y={0} stroke="#64748b" />
                <Bar dataKey="callChangeOi" name="Call Chg" fill="#f87171" radius={[2, 2, 0, 0]} />
                <Bar dataKey="putChangeOi" name="Put Chg" fill="#34d399" radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
}
