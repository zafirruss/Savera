"use client";
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip } from "recharts";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { formatCurrency } from "@/lib/utils";

interface Props { data: { day: number; expense: number }[]; }

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white dark:bg-[#16202e] border border-[#e2ecf0] dark:border-[#2a3a4e] rounded-2xl p-3 shadow-card-lg text-sm">
      <p className="text-[#9ca3af] dark:text-slate-500 text-xs mb-1">Hari ke-{label}</p>
      <p className="font-semibold text-[#FF1717]">{formatCurrency(payload[0].value)}</p>
    </div>
  );
};

export default function DailyChart({ data }: Props) {
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const isDark = mounted && resolvedTheme === "dark";

  const gridColor = isDark ? "#2a3a4e" : "#f0f6f8";
  const tickColor = isDark ? "#64748b" : "#9ca3af";

  return (
    <ResponsiveContainer width="100%" height={180}>
      <AreaChart data={data} margin={{ top: 4, right: 4, left: 4, bottom: 4 }}>
        <defs>
          <linearGradient id="dailyGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%"  stopColor="#6F93A1" stopOpacity={isDark ? 0.25 : 0.15} />
            <stop offset="95%" stopColor="#6F93A1" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
        <XAxis dataKey="day" tick={{ fill: tickColor, fontSize: 10 }} axisLine={false} tickLine={false} interval={4} />
        <YAxis tick={{ fill: tickColor, fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={v => `${(v / 1000).toFixed(0)}K`} />
        <Tooltip content={<CustomTooltip />} />
        <Area type="monotone" dataKey="expense" stroke="#6F93A1" strokeWidth={2} fill="url(#dailyGradient)" dot={false} />
      </AreaChart>
    </ResponsiveContainer>
  );
}
