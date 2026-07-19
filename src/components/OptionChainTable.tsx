"use client";

import type { OptionChainRow } from "@/lib/types";

interface OptionChainTableProps { chain: OptionChainRow[]; spotPrice: number; }

function formatNum(n: number): string {
  if (n >= 10000000) return (n / 10000000).toFixed(2) + " Cr";
  if (n >= 100000) return (n / 100000).toFixed(2) + " L";
  if (n >= 1000) return (n / 1000).toFixed(1) + " K";
  return n.toLocaleString();
}

export default function OptionChainTable({ chain, spotPrice }: OptionChainTableProps) {
  const filteredChain = chain.filter((row) => row.callOi > 0 || row.putOi > 0 || row.callLtp > 0 || row.putLtp > 0);

  return (
    <div className="bg-[#111827] border border-[#1e293b] rounded-xl overflow-hidden">
      <div className="px-3 sm:px-4 py-2 sm:py-3 border-b border-[#1e293b]">
        <h3 className="text-xs sm:text-sm font-semibold text-white">Live Option Chain</h3>
        <p className="text-[10px] sm:text-xs text-gray-500">Spot: ₹{spotPrice.toLocaleString(undefined, { minimumFractionDigits: 2 })} • {filteredChain.length} strikes</p>
      </div>
      <div className="overflow-x-auto -mx-px">
        <table className="w-full text-[10px] sm:text-xs min-w-[640px]">
          <thead>
            <tr className="bg-[#0a0e17]">
              <th colSpan={4} className="text-center py-1.5 sm:py-2 text-red-400 font-semibold border-b border-[#1e293b] text-[10px] sm:text-xs">CALLS</th>
              <th className="text-center py-1.5 sm:py-2 text-yellow-400 font-semibold border-b border-[#1e293b] bg-[#1a1f2e] text-[10px] sm:text-xs">STRIKE</th>
              <th colSpan={4} className="text-center py-1.5 sm:py-2 text-green-400 font-semibold border-b border-[#1e293b] text-[10px] sm:text-xs">PUTS</th>
            </tr>
            <tr className="bg-[#0a0e17] text-gray-500">
              <th className="px-1.5 sm:px-3 py-1.5 text-right">OI</th>
              <th className="px-1.5 sm:px-3 py-1.5 text-right">Chg</th>
              <th className="px-1.5 sm:px-3 py-1.5 text-right hidden sm:table-cell">Vol</th>
              <th className="px-1.5 sm:px-3 py-1.5 text-right">LTP</th>
              <th className="px-1.5 sm:px-3 py-1.5 text-center bg-[#1a1f2e]">Price</th>
              <th className="px-1.5 sm:px-3 py-1.5 text-left">LTP</th>
              <th className="px-1.5 sm:px-3 py-1.5 text-left hidden sm:table-cell">Vol</th>
              <th className="px-1.5 sm:px-3 py-1.5 text-left">Chg</th>
              <th className="px-1.5 sm:px-3 py-1.5 text-left">OI</th>
            </tr>
          </thead>
          <tbody>
            {filteredChain.map((row) => {
              const isItm = row.strikePrice < spotPrice;
              const isAtm = row.isAtm;
              const bgClass = isAtm ? "bg-yellow-500/10" : isItm ? "bg-blue-500/5" : "";
              return (
                <tr key={row.strikePrice} className={`border-b border-[#1e293b]/50 hover:bg-[#1e293b]/30 ${bgClass}`}>
                  <td className="px-1.5 sm:px-3 py-1.5 sm:py-2 text-right text-red-300 font-medium">{row.callOi > 0 ? formatNum(row.callOi) : "-"}</td>
                  <td className={`px-1.5 sm:px-3 py-1.5 sm:py-2 text-right font-medium ${row.callChangeOi > 0 ? "text-red-400" : row.callChangeOi < 0 ? "text-green-400" : "text-gray-600"}`}>{row.callChangeOi !== 0 ? (row.callChangeOi > 0 ? "+" : "") + formatNum(row.callChangeOi) : "-"}</td>
                  <td className="px-1.5 sm:px-3 py-1.5 sm:py-2 text-right text-gray-400 hidden sm:table-cell">{row.callVolume > 0 ? formatNum(row.callVolume) : "-"}</td>
                  <td className="px-1.5 sm:px-3 py-1.5 sm:py-2 text-right text-white font-medium">{row.callLtp > 0 ? row.callLtp.toFixed(2) : "-"}</td>
                  <td className={`px-1.5 sm:px-3 py-1.5 sm:py-2 text-center font-bold bg-[#1a1f2e] ${isAtm ? "text-yellow-400" : isItm ? "text-blue-300" : "text-white"}`}>
                    {row.strikePrice.toLocaleString()}
                    {isAtm && <span className="ml-0.5 text-[8px] sm:text-[10px] text-yellow-500"> ATM</span>}
                  </td>
                  <td className="px-1.5 sm:px-3 py-1.5 sm:py-2 text-left text-white font-medium">{row.putLtp > 0 ? row.putLtp.toFixed(2) : "-"}</td>
                  <td className="px-1.5 sm:px-3 py-1.5 sm:py-2 text-left text-gray-400 hidden sm:table-cell">{row.putVolume > 0 ? formatNum(row.putVolume) : "-"}</td>
                  <td className={`px-1.5 sm:px-3 py-1.5 sm:py-2 text-left font-medium ${row.putChangeOi > 0 ? "text-green-400" : row.putChangeOi < 0 ? "text-red-400" : "text-gray-600"}`}>{row.putChangeOi !== 0 ? (row.putChangeOi > 0 ? "+" : "") + formatNum(row.putChangeOi) : "-"}</td>
                  <td className="px-1.5 sm:px-3 py-1.5 sm:py-2 text-left text-green-300 font-medium">{row.putOi > 0 ? formatNum(row.putOi) : "-"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
