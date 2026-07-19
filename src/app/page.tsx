"use client";

import { useState, useEffect, useCallback } from "react";
import LoginScreen from "@/components/LoginScreen";
import Dashboard from "@/components/Dashboard";

export default function Home() {
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [userName, setUserName] = useState<string>("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const stored = sessionStorage.getItem("upstox_token");
    const storedName = sessionStorage.getItem("upstox_user");
    if (stored && stored.trim().length > 0) {
      setAccessToken(stored.trim());
      setUserName(storedName ?? "");
    }
    setLoading(false);
  }, []);

  const handleLogin = useCallback((token: string, name: string) => {
    sessionStorage.setItem("upstox_token", token);
    sessionStorage.setItem("upstox_user", name);
    setAccessToken(token);
    setUserName(name);
  }, []);

  const handleLogout = useCallback(() => {
    sessionStorage.removeItem("upstox_token");
    sessionStorage.removeItem("upstox_user");
    setAccessToken(null);
    setUserName("");
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0a0e17]">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-gray-400">Loading...</p>
        </div>
      </div>
    );
  }

  if (!accessToken || accessToken.trim().length === 0) {
    return <LoginScreen onLogin={handleLogin} />;
  }

  return (
    <Dashboard
      accessToken={accessToken}
      userName={userName}
      onLogout={handleLogout}
    />
  );
}
