"use client";

import type { StockAnalysis } from "@/lib/types";

interface StockHeaderProps {
  analysis: StockAnalysis;
  stockName: string;
  lastRefresh: Date | null;
  loading: boolean;
  onRefresh: () => void;
  availableExpiries: string[];
  selectedExpiry: string;
  onExpiryChange: (expiry: string) => void;
}

export default function StockHeader({
  analysis,
  stockName,
  lastRefresh,
  loading,
  onRefresh,
  availableExpiries,
  selectedExpiry,
  onExpiryChange,
}: StockHeaderProps) {
  const isPositive = analysis.priceChange >= 0;

  return (
    <div className="bg-[#111827] border border-[#1e293b] rounded-xl p-3 sm:p-4 mb-4">
      {/* Row 1: Symbol + Price */}
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-lg sm:text-2xl font-bold text-white">
              {analysis.symbol}
            </h1>
            <span className="text-xs sm:text-sm text-gray-400 truncate">{stockName}</span>
          </div>
          <div className="flex items-center gap-2 mt-1 flex-wrap">
            <span className="text-lg sm:text-2xl font-bold text-white">
              ₹{analysis.currentPrice.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
            <span
              className={`text-xs sm:text-sm font-semibold px-2 py-0.5 rounded ${
                isPositive
                  ? "text-green-400 bg-green-500/10"
                  : "text-red-400 bg-red-500/10"
              }`}
            >
              {isPositive ? "▲" : "▼"}{" "}
              {Math.abs(analysis.priceChange).toFixed(2)} (
              {Math.abs(analysis.priceChangePercent).toFixed(2)}%)
            </span>
          </div>
        </div>

        {/* Refresh button — always visible */}
        <button
          onClick={onRefresh}
          disabled={loading}
          className="p-2 bg-[#0a0e17] border border-[#2d3a4e] rounded-lg hover:border-blue-500/50 transition-colors disabled:opacity-50 shrink-0"
        >
          <svg
            className={`w-4 h-4 text-gray-400 ${loading ? "animate-spin" : ""}`}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
            />
          </svg>
        </button>
      </div>

      {/* Row 2: Controls */}
      <div className="flex items-center gap-2 flex-wrap">
        {/* Market Status */}
        <div className="flex items-center gap-1.5">
          <div
            className={`w-2 h-2 rounded-full ${
              analysis.marketStatus === "Market Open"
                ? "bg-green-500 animate-pulse"
                : "bg-yellow-500"
            }`}
          />
          <span className="text-[10px] sm:text-xs text-gray-400">
            {analysis.marketStatus}
          </span>
        </div>

        {/* Expiry Selector */}
        {availableExpiries.length > 0 && (
          <select
            value={selectedExpiry}
            onChange={(e) => onExpiryChange(e.target.value)}
            className="bg-[#0a0e17] border border-[#2d3a4e] rounded-lg text-xs sm:text-sm text-gray-300 px-2 py-1 focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            {availableExpiries.map((exp) => (
              <option key={exp} value={exp}>
                {new Date(exp).toLocaleDateString("en-IN", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                })}
              </option>
            ))}
          </select>
        )}

        {/* Last Updated */}
        {lastRefresh && (
          <span className="text-[10px] sm:text-xs text-gray-500">
            {lastRefresh.toLocaleTimeString("en-IN", {
              hour: "2-digit",
              minute: "2-digit",
              second: "2-digit",
            })}
          </span>
        )}
      </div>
    </div>
  );
}
