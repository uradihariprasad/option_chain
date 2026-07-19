"use client";

import { useState } from "react";

interface LoginScreenProps { onLogin: (token: string, name: string) => void; }

export default function LoginScreen({ onLogin }: LoginScreenProps) {
  const [token, setToken] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token.trim()) { setError("Please enter your Upstox access token"); return; }
    setLoading(true); setError("");
    try {
      const resp = await fetch("/api/upstox/validate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ accessToken: token.trim() }) });
      const data = await resp.json();
      if (!resp.ok) { setError(data.error || "Invalid access token"); setLoading(false); return; }
      onLogin(token.trim(), data.user?.user_name || data.user?.user_id || "Trader");
    } catch { setError("Failed to validate token."); } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0a0e17] p-3 sm:p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-6 sm:mb-8">
          <div className="flex items-center justify-center gap-2 sm:gap-3 mb-3 sm:mb-4">
            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center">
              <svg className="w-5 h-5 sm:w-7 sm:h-7 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>
            </div>
            <h1 className="text-lg sm:text-2xl font-bold text-white">Option Chain Intelligence</h1>
          </div>
          <p className="text-gray-400 text-xs sm:text-sm">Institutional-grade Support &amp; Resistance Analysis</p>
        </div>

        <div className="bg-[#111827] border border-[#1e293b] rounded-2xl p-5 sm:p-8">
          <h2 className="text-base sm:text-lg font-semibold text-white mb-2">Connect Your Account</h2>
          <p className="text-gray-400 text-xs sm:text-sm mb-4 sm:mb-6">Enter your Upstox API access token to start analyzing live option chain data.</p>

          <form onSubmit={handleSubmit} className="space-y-3 sm:space-y-4">
            <div>
              <label className="block text-xs sm:text-sm font-medium text-gray-300 mb-1.5 sm:mb-2">Upstox Access Token</label>
              <input type="password" value={token} onChange={(e) => setToken(e.target.value)} placeholder="Paste your access token here..." className="w-full px-3 sm:px-4 py-2.5 sm:py-3 bg-[#0a0e17] border border-[#2d3a4e] rounded-xl text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            {error && <div className="bg-red-500/10 border border-red-500/30 rounded-lg px-3 sm:px-4 py-2 sm:py-3 text-red-400 text-xs sm:text-sm">{error}</div>}
            <button type="submit" disabled={loading} className="w-full py-2.5 sm:py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white text-sm sm:text-base font-semibold rounded-xl disabled:opacity-50 flex items-center justify-center gap-2 active:scale-[0.98] transition-transform">
              {loading ? (<><div className="w-4 h-4 sm:w-5 sm:h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />Validating...</>) : (<>Connect &amp; Start</>)}
            </button>
          </form>

          <div className="mt-4 sm:mt-6 p-3 sm:p-4 bg-[#0a0e17] rounded-xl border border-[#1e293b]">
            <h3 className="text-xs sm:text-sm font-medium text-gray-300 mb-1.5 sm:mb-2">🔒 Security</h3>
            <ul className="text-[10px] sm:text-xs text-gray-500 space-y-0.5 sm:space-y-1">
              <li>• Token stored only in browser session</li>
              <li>• Never saved to database</li>
              <li>• Cleared on browser close</li>
            </ul>
          </div>
        </div>
        <p className="text-center text-gray-600 text-[10px] sm:text-xs mt-3 sm:mt-4">Powered by Upstox API</p>
      </div>
    </div>
  );
}
