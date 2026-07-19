"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import type { StockAnalysis } from "@/lib/types";
import SearchBar from "./SearchBar";
import StockHeader from "./StockHeader";
import SupportResistancePanel from "./SupportResistancePanel";
import OptionChainTable from "./OptionChainTable";
import OIChart from "./OIChart";
import AlertsPanel from "./AlertsPanel";
import StrengthGauge from "./StrengthGauge";
import PCRIndicator from "./PCRIndicator";
import ExpectedMovePanel from "./ExpectedMovePanel";

interface DashboardProps {
  accessToken: string;
  userName: string;
  onLogout: () => void;
}

export default function Dashboard({
  accessToken,
  userName,
  onLogout,
}: DashboardProps) {
  const [analysis, setAnalysis] = useState<
    (StockAnalysis & { availableExpiries?: string[]; stockName?: string }) | null
  >(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [selectedSymbol, setSelectedSymbol] = useState("");
  const [selectedExpiry, setSelectedExpiry] = useState("");
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [refreshInterval, setRefreshInterval] = useState(30);
  const [lastRefresh, setLastRefresh] = useState<Date | null>(null);
  const [activeTab, setActiveTab] = useState<"overview" | "chain" | "charts">("overview");
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const fetchAnalysis = useCallback(
    async (symbol: string, expiry?: string) => {
      if (!accessToken) {
        setError("Access token not available. Please login again.");
        return;
      }
      setLoading(true);
      setError("");
      try {
        let url = `/api/upstox/option-chain?symbol=${encodeURIComponent(symbol)}&token=${encodeURIComponent(accessToken)}`;
        if (expiry) url += `&expiry=${encodeURIComponent(expiry)}`;
        const resp = await fetch(url, {
          method: "GET",
          headers: { "Content-Type": "application/json", "X-Upstox-Token": accessToken },
        });
        const text = await resp.text();
        if (text.startsWith("<!") || text.startsWith("<html") || text.startsWith("<HTML")) {
          throw new Error("Server returned an error page. Please try again.");
        }
        let data;
        try { data = JSON.parse(text); } catch { throw new Error("Invalid response from server."); }
        if (!resp.ok) throw new Error(data.error || data.message || "Failed to fetch data");
        setAnalysis(data);
        setLastRefresh(new Date());
        if (data.availableExpiries?.length && !expiry) setSelectedExpiry(data.availableExpiries[0]);
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : "Unknown error occurred");
      } finally {
        setLoading(false);
      }
    },
    [accessToken]
  );

  const handleSearch = useCallback((symbol: string) => {
    setSelectedSymbol(symbol);
    setSelectedExpiry("");
    fetchAnalysis(symbol);
  }, [fetchAnalysis]);

  const handleExpiryChange = useCallback((expiry: string) => {
    setSelectedExpiry(expiry);
    if (selectedSymbol) fetchAnalysis(selectedSymbol, expiry);
  }, [selectedSymbol, fetchAnalysis]);

  useEffect(() => {
    if (intervalRef.current) { clearInterval(intervalRef.current); intervalRef.current = null; }
    if (autoRefresh && selectedSymbol) {
      intervalRef.current = setInterval(() => {
        fetchAnalysis(selectedSymbol, selectedExpiry || undefined);
      }, refreshInterval * 1000);
    }
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [autoRefresh, selectedSymbol, selectedExpiry, refreshInterval, fetchAnalysis]);

  return (
    <div className="min-h-screen bg-[#0a0e17]">
      {/* Header */}
      <header className="bg-[#111827] border-b border-[#1e293b] sticky top-0 z-50">
        <div className="max-w-[1920px] mx-auto px-3 sm:px-4 py-2 sm:py-3 flex items-center gap-2 sm:gap-4">
          <div className="flex items-center gap-2 shrink-0">
            <div className="w-7 h-7 sm:w-8 sm:h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
              <svg className="w-4 h-4 sm:w-5 sm:h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
              </svg>
            </div>
            <span className="text-white font-bold text-xs sm:text-sm hidden md:block">OCI Platform</span>
          </div>

          <div className="flex-1 min-w-0">
            <SearchBar onSearch={handleSearch} />
          </div>

          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
            <div className="hidden sm:flex items-center gap-2 bg-[#0a0e17] px-2 py-1 rounded-lg border border-[#1e293b]">
              <button
                onClick={() => setAutoRefresh(!autoRefresh)}
                className={`w-2 h-2 rounded-full ${autoRefresh ? "bg-green-500 animate-pulse" : "bg-gray-600"}`}
              />
              <span className="text-[10px] sm:text-xs text-gray-400">{autoRefresh ? `${refreshInterval}s` : "Off"}</span>
              <select
                value={refreshInterval}
                onChange={(e) => setRefreshInterval(Number(e.target.value))}
                className="bg-transparent text-[10px] sm:text-xs text-gray-400 border-none focus:outline-none cursor-pointer"
              >
                <option value={15}>15s</option>
                <option value={30}>30s</option>
                <option value={60}>60s</option>
                <option value={120}>120s</option>
              </select>
            </div>
            <span className="hidden sm:block text-[10px] sm:text-xs text-gray-400">👤 {userName}</span>
            <button
              onClick={onLogout}
              className="text-[10px] sm:text-xs text-gray-500 hover:text-red-400 px-1.5 sm:px-2 py-1 rounded border border-[#2d3a4e] hover:border-red-500/30"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-[1920px] mx-auto p-2 sm:p-4">
        {/* Welcome Screen */}
        {!selectedSymbol && !analysis && (
          <div className="flex flex-col items-center justify-center py-12 sm:py-20 px-2">
            <div className="w-14 h-14 sm:w-20 sm:h-20 bg-gradient-to-br from-blue-500/20 to-purple-600/20 rounded-2xl flex items-center justify-center mb-4 sm:mb-6">
              <svg className="w-7 h-7 sm:w-10 sm:h-10 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-white mb-2 text-center">Search any F&amp;O Stock</h2>
            <p className="text-gray-400 mb-2 text-center max-w-md text-sm">Analyze live option chain for dynamic support &amp; resistance</p>
            <p className="text-blue-400 text-xs sm:text-sm mb-4 sm:mb-6 font-semibold">📊 180+ F&amp;O Stocks &amp; Indices</p>

            <div className="mb-4 sm:mb-6 w-full max-w-2xl">
              <p className="text-[10px] sm:text-xs text-gray-500 uppercase tracking-wider mb-2 text-center">Popular</p>
              <div className="flex flex-wrap gap-1.5 sm:gap-2 justify-center">
                {["RELIANCE","SBIN","TCS","INFY","HDFCBANK","ICICIBANK","TATAMOTORS","BAJFINANCE","LT","ITC"].map((s) => (
                  <button key={s} onClick={() => handleSearch(s)} className="px-3 py-1.5 sm:px-4 sm:py-2 bg-[#111827] border border-[#2d3a4e] rounded-lg text-xs sm:text-sm text-gray-300 hover:text-white hover:border-blue-500/50 hover:bg-blue-500/10 transition-all active:scale-95">{s}</button>
                ))}
              </div>
            </div>

            <div className="mb-4 sm:mb-6">
              <p className="text-[10px] sm:text-xs text-gray-500 uppercase tracking-wider mb-2 text-center">Indices</p>
              <div className="flex flex-wrap gap-1.5 sm:gap-2 justify-center">
                {["NIFTY","BANKNIFTY","FINNIFTY","MIDCPNIFTY"].map((s) => (
                  <button key={s} onClick={() => handleSearch(s)} className="px-3 py-1.5 sm:px-4 sm:py-2 bg-[#111827] border border-yellow-500/30 rounded-lg text-xs sm:text-sm text-yellow-400 hover:text-yellow-300 hover:border-yellow-500/50 hover:bg-yellow-500/10 transition-all active:scale-95">{s}</button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-4 w-full max-w-3xl">
              {[
                { title: "Banking", stocks: ["AXISBANK","KOTAKBANK","PNB","BANKBARODA"], color: "blue" },
                { title: "IT", stocks: ["WIPRO","HCLTECH","TECHM","LTIM"], color: "green" },
                { title: "Auto", stocks: ["MARUTI","M&M","TATAMOTORS","HEROMOTOCO"], color: "purple" },
                { title: "Pharma", stocks: ["SUNPHARMA","DRREDDY","CIPLA","DIVISLAB"], color: "red" },
              ].map((cat) => (
                <div key={cat.title} className="bg-[#111827] border border-[#1e293b] rounded-xl p-3">
                  <p className="text-[10px] sm:text-xs text-gray-500 uppercase mb-1.5">{cat.title}</p>
                  <div className="flex flex-wrap gap-1">
                    {cat.stocks.map((s) => (
                      <button key={s} onClick={() => handleSearch(s)} className={`text-[10px] sm:text-xs text-${cat.color}-400 hover:text-${cat.color}-300 active:scale-95`}>{s}</button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {error && (
          <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-3 sm:p-4 mb-4 flex items-center gap-2">
            <svg className="w-4 h-4 sm:w-5 sm:h-5 text-red-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p className="text-red-400 text-xs sm:text-sm flex-1">{error}</p>
            <button onClick={() => setError("")} className="text-red-400 hover:text-red-300 shrink-0">✕</button>
          </div>
        )}

        {loading && !analysis && (
          <div className="flex flex-col items-center justify-center py-20 sm:py-32">
            <div className="w-12 h-12 sm:w-16 sm:h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-4" />
            <p className="text-gray-400 text-sm">Fetching live option chain for {selectedSymbol}...</p>
          </div>
        )}

        {analysis && (
          <>
            <StockHeader
              analysis={analysis}
              stockName={analysis.stockName ?? analysis.symbol}
              lastRefresh={lastRefresh}
              loading={loading}
              onRefresh={() => fetchAnalysis(selectedSymbol, selectedExpiry || undefined)}
              availableExpiries={analysis.availableExpiries ?? []}
              selectedExpiry={selectedExpiry}
              onExpiryChange={handleExpiryChange}
            />

            {/* Tab Navigation */}
            <div className="flex gap-0.5 sm:gap-1 bg-[#111827] p-1 rounded-xl border border-[#1e293b] mb-3 sm:mb-4 w-full sm:w-fit overflow-x-auto">
              {([
                { key: "overview", label: "Overview" },
                { key: "chain", label: "Option Chain" },
                { key: "charts", label: "Charts" },
              ] as const).map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`flex-1 sm:flex-none px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition-all whitespace-nowrap ${
                    activeTab === tab.key ? "bg-blue-600 text-white" : "text-gray-400 hover:text-white hover:bg-[#1e293b]"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {activeTab === "overview" && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 sm:gap-4">
                {/* Left column */}
                <div className="lg:col-span-2 space-y-3 sm:space-y-4">
                  <ExpectedMovePanel expectedMove={analysis.expectedMove} currentPrice={analysis.currentPrice} />

                  <div className="grid grid-cols-1 gap-3 sm:gap-4">
                    <SupportResistancePanel type="support" levels={analysis.supports} spotPrice={analysis.currentPrice} />
                    <SupportResistancePanel type="resistance" levels={analysis.resistances} spotPrice={analysis.currentPrice} />
                  </div>

                  <div className="grid grid-cols-2 gap-2 sm:gap-4">
                    <StrengthGauge label="Support Strength" value={analysis.supports[0]?.strength ?? 0} color="green" />
                    <StrengthGauge label="Resistance Strength" value={analysis.resistances[0]?.strength ?? 0} color="red" />
                    <StrengthGauge label="Support Confidence" value={analysis.supports[0]?.confidence ?? 0} color="blue" />
                    <StrengthGauge label="Resistance Confidence" value={analysis.resistances[0]?.confidence ?? 0} color="yellow" />
                  </div>

                  <div className="grid grid-cols-2 gap-2 sm:gap-4">
                    <PCRIndicator pcr={analysis.pcr} />
                    <div className="bg-[#111827] border border-[#1e293b] rounded-xl p-3 sm:p-4">
                      <p className="text-[10px] sm:text-xs text-gray-500 mb-1">ATM Strike</p>
                      <p className="text-base sm:text-xl font-bold text-white">₹{analysis.atmStrike.toLocaleString()}</p>
                      <p className="text-[10px] sm:text-xs text-gray-400 mt-1 truncate">Exp: {analysis.expiryDate}</p>
                    </div>
                    <div className="bg-[#111827] border border-[#1e293b] rounded-xl p-3 sm:p-4">
                      <p className="text-[10px] sm:text-xs text-gray-500 mb-1">Max Pain</p>
                      <p className="text-base sm:text-xl font-bold text-yellow-400">₹{analysis.expectedMove.maxPainStrike.toLocaleString()}</p>
                      <p className={`text-[10px] sm:text-xs mt-1 ${analysis.expectedMove.distanceToMaxPain >= 0 ? "text-green-400" : "text-red-400"}`}>
                        {analysis.expectedMove.distanceToMaxPain >= 0 ? "↑" : "↓"} {Math.abs(analysis.expectedMove.distanceToMaxPainPercent)}%
                      </p>
                    </div>
                    <div className="bg-[#111827] border border-[#1e293b] rounded-xl p-3 sm:p-4">
                      <p className="text-[10px] sm:text-xs text-gray-500 mb-1">R:R Ratio</p>
                      <p className={`text-base sm:text-xl font-bold ${analysis.expectedMove.riskRewardRatio >= 1.5 ? "text-green-400" : analysis.expectedMove.riskRewardRatio >= 1 ? "text-yellow-400" : "text-red-400"}`}>
                        1:{analysis.expectedMove.riskRewardRatio.toFixed(2)}
                      </p>
                      <p className="text-[10px] sm:text-xs text-gray-400 mt-1">{analysis.expectedMove.riskRewardLabel}</p>
                    </div>
                  </div>

                  <OIChart chain={analysis.optionChain} spotPrice={analysis.currentPrice} />
                </div>

                {/* Right column: Alerts + OI Summary */}
                <div className="space-y-3 sm:space-y-4">
                  <AlertsPanel alerts={analysis.alerts} />
                  <div className="bg-[#111827] border border-[#1e293b] rounded-xl p-3 sm:p-4">
                    <h3 className="text-xs sm:text-sm font-semibold text-white mb-3">OI Summary</h3>
                    <div className="space-y-2 sm:space-y-3">
                      {[
                        { label: "Total Call OI", value: analysis.totalCallOi, color: "text-red-400" },
                        { label: "Total Put OI", value: analysis.totalPutOi, color: "text-green-400" },
                      ].map((item) => (
                        <div key={item.label} className="flex justify-between items-center">
                          <span className="text-[10px] sm:text-xs text-gray-400">{item.label}</span>
                          <span className={`text-xs sm:text-sm font-medium ${item.color}`}>{item.value.toLocaleString()}</span>
                        </div>
                      ))}
                      <div className="h-px bg-[#1e293b]" />
                      {[
                        { label: "Call OI Change", value: analysis.totalCallChangeOi, posColor: "text-red-400", negColor: "text-green-400" },
                        { label: "Put OI Change", value: analysis.totalPutChangeOi, posColor: "text-green-400", negColor: "text-red-400" },
                      ].map((item) => (
                        <div key={item.label} className="flex justify-between items-center">
                          <span className="text-[10px] sm:text-xs text-gray-400">{item.label}</span>
                          <span className={`text-xs sm:text-sm font-medium ${item.value >= 0 ? item.posColor : item.negColor}`}>
                            {item.value >= 0 ? "+" : ""}{item.value.toLocaleString()}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "chain" && (
              <OptionChainTable chain={analysis.optionChain} spotPrice={analysis.currentPrice} />
            )}

            {activeTab === "charts" && (
              <div className="space-y-3 sm:space-y-4">
                <OIChart chain={analysis.optionChain} spotPrice={analysis.currentPrice} fullWidth />
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
