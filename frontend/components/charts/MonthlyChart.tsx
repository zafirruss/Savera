"use client";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from "recharts";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { formatCurrency } from "@/lib/utils";

interface Props { data: { month: string; income: number; expense: number }[]; }

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white dark:bg-[#16202e] border border-[#e2ecf0] dark:border-[#2a3a4e] rounded-2xl p-3 shadow-card-lg text-sm">
      <p className="font-semibold text-[#374151] dark:text-slate-300 mb-1.5">{label}</p>
      {payload.map((p: any) => (
        <p key={p.name} style={{ color: p.color }} className="text-xs">
          {p.name === "income" ? "Pemasukan" : "Pengeluaran"}: {formatCurrency(p.value)}
        </p>
      ))}
    </div>
  );
};

export default function MonthlyChart({ data }: Props) {
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const isDark = mounted && resolvedTheme === "dark";

  const gridColor = isDark ? "#2a3a4e" : "#f0f6f8";
  const tickColor = isDark ? "#64748b" : "#9ca3af";

  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={data} margin={{ top: 4, right: 4, left: 4, bottom: 4 }} barGap={3}>
        <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
        <XAxis dataKey="month" tick={{ fill: tickColor, fontSize: 11 }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fill: tickColor, fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={v => `${(v / 1000).toFixed(0)}K`} />
        <Tooltip content={<CustomTooltip />} cursor={{ fill: isDark ? "rgba(111,147,161,0.1)" : "rgba(111,147,161,0.05)" }} />
        <Legend formatter={v => <span style={{ color: tickColor, fontSize: 11 }}>{v === "income" ? "Pemasukan" : "Pengeluaran"}</span>} wrapperStyle={{ paddingTop: 12 }} />
        <Bar dataKey="income"  fill="#6F93A1" radius={[6, 6, 0, 0]} maxBarSize={28} />
        <Bar dataKey="expense" fill="#FF1717" radius={[6, 6, 0, 0]} maxBarSize={28} opacity={0.75} />
      </BarChart>
    </ResponsiveContainer>
  );
}
