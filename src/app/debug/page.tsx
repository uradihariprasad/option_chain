"use client";

import { useState } from "react";

export default function DebugPage() {
  const [token, setToken] = useState("");
  const [symbol, setSymbol] = useState("RELIANCE");
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<Record<string, unknown> | null>(null);
  const [error, setError] = useState("");

  const runTest = async () => {
    if (!token.trim()) {
      setError("Please enter your Upstox access token");
      return;
    }

    setLoading(true);
    setError("");
    setResults(null);

    try {
      const resp = await fetch("/api/upstox/test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ accessToken: token.trim(), symbol }),
      });

      const data = await resp.json();
      setResults(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Test failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0e17] text-white p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-2xl font-bold mb-6">🔧 Upstox API Debug Tool</h1>

        <div className="bg-[#111827] border border-[#1e293b] rounded-xl p-6 mb-6">
          <h2 className="text-lg font-semibold mb-4">Test Your Connection</h2>

          <div className="space-y-4">
            <div>
              <label className="block text-sm text-gray-400 mb-2">
                Upstox Access Token
              </label>
              <input
                type="password"
                value={token}
                onChange={(e) => setToken(e.target.value)}
                placeholder="Paste your access token..."
                className="w-full px-4 py-3 bg-[#0a0e17] border border-[#2d3a4e] rounded-lg text-white"
              />
            </div>

            <div>
              <label className="block text-sm text-gray-400 mb-2">
                Test Symbol
              </label>
              <select
                value={symbol}
                onChange={(e) => setSymbol(e.target.value)}
                className="px-4 py-2 bg-[#0a0e17] border border-[#2d3a4e] rounded-lg text-white"
              >
                <option value="RELIANCE">RELIANCE</option>
                <option value="NIFTY">NIFTY</option>
                <option value="SBIN">SBIN</option>
                <option value="TCS">TCS</option>
              </select>
            </div>

            <button
              onClick={runTest}
              disabled={loading}
              className="px-6 py-3 bg-blue-600 hover:bg-blue-700 rounded-lg font-semibold disabled:opacity-50"
            >
              {loading ? "Testing..." : "Run API Tests"}
            </button>
          </div>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 mb-6 text-red-400">
            {error}
          </div>
        )}

        {results && (
          <div className="bg-[#111827] border border-[#1e293b] rounded-xl p-6">
            <h2 className="text-lg font-semibold mb-4">Test Results</h2>

            <div className="space-y-4">
              <div className="bg-[#0a0e17] p-4 rounded-lg">
                <p className="text-sm text-gray-400">Token Length: {results.tokenLength as number}</p>
                <p className="text-sm text-gray-400">Token Start: {results.tokenStart as string}</p>
              </div>

              {Array.isArray(results.tests) && results.tests.map((test, idx: number) => {
                const t = test as { 
                  name?: string; 
                  ok?: boolean; 
                  error?: string; 
                  isHtml?: boolean; 
                  status?: number;
                  url?: string;
                  expiry?: string;
                  response?: string;
                };
                return (
                <div
                  key={idx}
                  className={`p-4 rounded-lg border ${
                    t.ok
                      ? "bg-green-500/10 border-green-500/30"
                      : t.error || t.isHtml
                      ? "bg-red-500/10 border-red-500/30"
                      : "bg-yellow-500/10 border-yellow-500/30"
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-semibold">{t.name}</span>
                    <span
                      className={`text-sm ${
                        t.ok ? "text-green-400" : "text-red-400"
                      }`}
                    >
                      {t.ok ? "✓ Success" : t.error ? "✗ Error" : `Status: ${t.status}`}
                    </span>
                  </div>
                  
                  {t.url && (
                    <p className="text-xs text-gray-500 mb-2 break-all">
                      URL: {t.url}
                    </p>
                  )}
                  
                  {t.isHtml && (
                    <p className="text-sm text-red-400 mb-2">
                      ⚠️ API returned HTML instead of JSON - This usually means:
                      <br />• Token is invalid or expired
                      <br />• API endpoint is blocked
                      <br />• Rate limit exceeded
                    </p>
                  )}
                  
                  {t.expiry && (
                    <p className="text-sm text-green-400 mb-2">
                      Next Expiry: {t.expiry}
                    </p>
                  )}
                  
                  {t.error && (
                    <p className="text-sm text-red-400">{t.error}</p>
                  )}
                  
                  {t.response && !t.isHtml && (
                    <pre className="text-xs text-gray-400 bg-black/30 p-2 rounded mt-2 overflow-x-auto">
                      {t.response}
                    </pre>
                  )}
                </div>
              );})}
            </div>

            <div className="mt-6 p-4 bg-blue-500/10 border border-blue-500/30 rounded-lg">
              <h3 className="font-semibold text-blue-400 mb-2">💡 Troubleshooting Tips</h3>
              <ul className="text-sm text-gray-300 space-y-1">
                <li>• Access tokens expire daily - generate a fresh one</li>
                <li>• Make sure you copy the ENTIRE token</li>
                <li>• Token should start with &quot;eyJ&quot; (JWT format)</li>
                <li>• Check if your Upstox app has required permissions</li>
                <li>• Try during market hours (9:15 AM - 3:30 PM IST)</li>
              </ul>
            </div>
          </div>
        )}

        <div className="mt-6 text-center">
          <a
            href="/"
            className="text-blue-400 hover:text-blue-300 text-sm"
          >
            ← Back to Main App
          </a>
        </div>
      </div>
    </div>
  );
}
