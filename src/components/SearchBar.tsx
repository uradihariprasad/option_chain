"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import type { FnoStock } from "@/lib/types";

interface SearchBarProps { onSearch: (symbol: string) => void; }

export default function SearchBar({ onSearch }: SearchBarProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<FnoStock[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const searchStocks = useCallback(async (q: string) => {
    try {
      const resp = await fetch(`/api/upstox/search?q=${encodeURIComponent(q)}`);
      const data = await resp.json();
      setResults(data.results ?? []);
      setShowDropdown(true);
      setSelectedIndex(-1);
    } catch { setResults([]); }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (query.trim()) searchStocks(query);
      else { setResults([]); setShowDropdown(false); }
    }, 200);
    return () => clearTimeout(timer);
  }, [query, searchStocks]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) setShowDropdown(false);
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSelect = (symbol: string) => { setQuery(symbol); setShowDropdown(false); onSearch(symbol); };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setSelectedIndex((p) => Math.min(p + 1, results.length - 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setSelectedIndex((p) => Math.max(p - 1, 0)); }
    else if (e.key === "Enter") { e.preventDefault(); if (selectedIndex >= 0 && results[selectedIndex]) handleSelect(results[selectedIndex].symbol); else if (query.trim()) handleSelect(query.trim().toUpperCase()); }
    else if (e.key === "Escape") setShowDropdown(false);
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <div className="relative">
        <svg className="absolute left-2.5 sm:left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 sm:w-4 sm:h-4 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        <input
          type="text" value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => query.trim() && setShowDropdown(true)}
          onKeyDown={handleKeyDown}
          placeholder="Search F&O stocks..."
          className="w-full pl-8 sm:pl-10 pr-3 sm:pr-4 py-2 sm:py-2.5 bg-[#0a0e17] border border-[#2d3a4e] rounded-xl text-xs sm:text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all"
        />
      </div>
      {showDropdown && results.length > 0 && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-[#111827] border border-[#2d3a4e] rounded-xl overflow-hidden shadow-2xl z-50 max-h-64 sm:max-h-80 overflow-y-auto">
          {results.map((stock, idx) => (
            <button
              key={stock.symbol} onClick={() => handleSelect(stock.symbol)}
              className={`w-full px-3 sm:px-4 py-2.5 sm:py-3 flex items-center gap-2 sm:gap-3 text-left transition-colors ${idx === selectedIndex ? "bg-blue-600/20 text-white" : "hover:bg-[#1e293b] text-gray-300"}`}
            >
              <span className="font-semibold text-xs sm:text-sm min-w-[70px] sm:min-w-[100px]">{stock.symbol}</span>
              <span className="text-[10px] sm:text-xs text-gray-500 truncate">{stock.name}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
