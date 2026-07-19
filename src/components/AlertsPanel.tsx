"use client";

import type { Alert } from "@/lib/types";

interface AlertsPanelProps { alerts: Alert[]; }

function getSeverityColor(s: string): string {
  if (s === "critical") return "border-red-500/30 bg-red-500/10";
  if (s === "warning") return "border-yellow-500/30 bg-yellow-500/10";
  if (s === "success") return "border-green-500/30 bg-green-500/10";
  return "border-blue-500/30 bg-blue-500/10";
}
function getSeverityIcon(s: string): string {
  if (s === "critical") return "🔴";
  if (s === "warning") return "🟡";
  if (s === "success") return "🟢";
  return "🔵";
}
function getSeverityText(s: string): string {
  if (s === "critical") return "text-red-400";
  if (s === "warning") return "text-yellow-400";
  if (s === "success") return "text-green-400";
  return "text-blue-400";
}

export default function AlertsPanel({ alerts }: AlertsPanelProps) {
  return (
    <div className="bg-[#111827] border border-[#1e293b] rounded-xl overflow-hidden">
      <div className="px-3 sm:px-4 py-2 sm:py-3 border-b border-[#1e293b] flex items-center gap-2">
        <span className="text-base sm:text-lg">⚡</span>
        <h3 className="text-xs sm:text-sm font-semibold text-white">Live Alerts</h3>
        <span className="text-[10px] sm:text-xs bg-blue-500/20 text-blue-400 px-1.5 sm:px-2 py-0.5 rounded-full ml-auto">{alerts.length}</span>
      </div>
      <div className="p-2 sm:p-3 space-y-1.5 sm:space-y-2 max-h-[400px] sm:max-h-[500px] overflow-y-auto">
        {alerts.length === 0 ? (
          <p className="text-xs sm:text-sm text-gray-500 text-center py-4">No alerts</p>
        ) : (
          alerts.map((alert) => (
            <div key={alert.id} className={`border rounded-lg p-2 sm:p-3 ${getSeverityColor(alert.severity)}`}>
              <div className="flex items-start gap-1.5 sm:gap-2">
                <span className="text-xs sm:text-sm mt-0.5">{getSeverityIcon(alert.severity)}</span>
                <div className="flex-1 min-w-0">
                  <p className={`text-[10px] sm:text-xs font-semibold ${getSeverityText(alert.severity)}`}>{alert.type}</p>
                  <p className="text-[10px] sm:text-xs text-gray-400 mt-0.5 leading-relaxed">{alert.message}</p>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
