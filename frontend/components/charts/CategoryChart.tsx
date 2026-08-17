"use client";
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend } from "recharts";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { formatCurrency, CATEGORY_LABELS } from "@/lib/utils";

interface Props { data: { name: string; value: number }[]; }

const COLORS = ["#6F93A1", "#10B981", "#F59E0B", "#8B5CF6", "#06B6D4", "#F97316", "#EC4899", "#14B8A6", "#3B82F6", "#94A3B8"];

const CustomTooltip = ({ active, payload }: any) => {
  if (!active || !payload?.length) return null;
  const d = payload[0];
  return (
    <div className="bg-white dark:bg-[#16202e] border border-[#e2ecf0] dark:border-[#2a3a4e] rounded-2xl p-3 shadow-card-lg text-sm">
      <p className="font-semibold text-[#374151] dark:text-slate-300">{CATEGORY_LABELS[d.name] || d.name}</p>
      <p style={{ color: d.payload.fill }} className="text-xs">{formatCurrency(d.value)}</p>
    </div>
  );
};

const CustomLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }: any) => {
  if (percent < 0.06) return null;
  const RADIAN = Math.PI / 180;
  const r = innerRadius + (outerRadius - innerRadius) * 0.5;
  return (
    <text x={cx + r * Math.cos(-midAngle * RADIAN)} y={cy + r * Math.sin(-midAngle * RADIAN)}
      fill="white" textAnchor="middle" dominantBaseline="central" fontSize={10} fontWeight={700}>
      {`${(percent * 100).toFixed(0)}%`}
    </text>
  );
};

export default function CategoryChart({ data }: Props) {
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const isDark = mounted && resolvedTheme === "dark";
  const tickColor = isDark ? "#64748b" : "#9ca3af";

  return (
    <ResponsiveContainer width="100%" height={220}>
      <PieChart>
        <Pie data={data} cx="50%" cy="50%" outerRadius={85} dataKey="value" labelLine={false} label={<CustomLabel />}>
          {data.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
        </Pie>
        <Tooltip content={<CustomTooltip />} />
        <Legend
          formatter={v => <span style={{ color: tickColor, fontSize: 11 }}>{CATEGORY_LABELS[v] || v}</span>}
          wrapperStyle={{ fontSize: "11px" }}
        />
      </PieChart>
    </ResponsiveContainer>
  );
}
