"use client";

interface PCRIndicatorProps {
  pcr: number;
}

export default function PCRIndicator({ pcr }: PCRIndicatorProps) {
  let sentiment: string, sentimentColor: string, bgColor: string;
  if (pcr >= 1.5) { sentiment = "Very Bullish"; sentimentColor = "text-green-400"; bgColor = "bg-green-500/10"; }
  else if (pcr >= 1.2) { sentiment = "Bullish"; sentimentColor = "text-green-400"; bgColor = "bg-green-500/10"; }
  else if (pcr >= 0.8) { sentiment = "Neutral"; sentimentColor = "text-yellow-400"; bgColor = "bg-yellow-500/10"; }
  else if (pcr >= 0.5) { sentiment = "Bearish"; sentimentColor = "text-red-400"; bgColor = "bg-red-500/10"; }
  else { sentiment = "Very Bearish"; sentimentColor = "text-red-400"; bgColor = "bg-red-500/10"; }

  return (
    <div className="bg-[#111827] border border-[#1e293b] rounded-xl p-3 sm:p-4">
      <p className="text-[10px] sm:text-xs text-gray-500 mb-1">Put/Call Ratio</p>
      <p className="text-base sm:text-2xl font-bold text-white">{pcr.toFixed(2)}</p>
      <div className={`mt-1.5 sm:mt-2 inline-block px-2 py-0.5 rounded ${bgColor}`}>
        <span className={`text-[10px] sm:text-xs font-semibold ${sentimentColor}`}>{sentiment}</span>
      </div>
    </div>
  );
}
