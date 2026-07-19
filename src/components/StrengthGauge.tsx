"use client";

interface StrengthGaugeProps {
  label: string;
  value: number;
  color: "green" | "red" | "blue" | "yellow";
}

export default function StrengthGauge({ label, value, color }: StrengthGaugeProps) {
  const colorMap = {
    green: { ring: "stroke-green-500", text: "text-green-400" },
    red: { ring: "stroke-red-500", text: "text-red-400" },
    blue: { ring: "stroke-blue-500", text: "text-blue-400" },
    yellow: { ring: "stroke-yellow-500", text: "text-yellow-400" },
  };
  const c = colorMap[color];
  const radius = 32;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (value / 100) * circumference;

  return (
    <div className="bg-[#111827] border border-[#1e293b] rounded-xl p-3 sm:p-4 flex flex-col items-center">
      <p className="text-[10px] sm:text-xs text-gray-500 mb-1.5 sm:mb-2 text-center leading-tight">{label}</p>
      <div className="relative w-16 h-16 sm:w-20 sm:h-20">
        <svg className="w-16 h-16 sm:w-20 sm:h-20 -rotate-90" viewBox="0 0 72 72">
          <circle cx="36" cy="36" r={radius} fill="none" stroke="#1e293b" strokeWidth="5" />
          <circle cx="36" cy="36" r={radius} fill="none" className={c.ring} strokeWidth="5" strokeLinecap="round" strokeDasharray={circumference} strokeDashoffset={offset} style={{ transition: "stroke-dashoffset 0.8s ease" }} />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className={`text-sm sm:text-lg font-bold ${c.text}`}>{value}%</span>
        </div>
      </div>
      <p className="text-[10px] sm:text-xs text-gray-400 mt-1.5 sm:mt-2">
        {value >= 80 ? "Strong" : value >= 60 ? "Moderate" : value >= 40 ? "Weak" : "Very Weak"}
      </p>
    </div>
  );
}
