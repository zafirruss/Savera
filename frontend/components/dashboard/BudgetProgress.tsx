"use client";
import { motion } from "framer-motion";
import { formatCurrency } from "@/lib/utils";

interface Props { label: string; spent: number; budget: number; className?: string; }

export default function BudgetProgress({ label, spent, budget, className }: Props) {
  const pct = budget > 0 ? Math.min((spent / budget) * 100, 100) : 0;
  const color =
    pct >= 90 ? "bg-gradient-to-r from-[#FF1717] to-[#cc0000]" :
    pct >= 70 ? "bg-gradient-to-r from-amber-400 to-amber-500" :
    "bg-gradient-to-r from-[#6F93A1] to-[#4A7B8C]";

  return (
    <div className={`space-y-2 mb-4 last:mb-0 ${className || ""}`}>
      <div className="flex items-center justify-between text-sm">
        <span className="font-medium text-[#374151] dark:text-slate-300 text-xs">{label}</span>
        <span className="text-[#9ca3af] dark:text-slate-500 text-xs">{formatCurrency(spent)} / {formatCurrency(budget)}</span>
      </div>
      <div className="h-2 bg-[#f0f6f8] dark:bg-[#1e2a3a] rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className={`h-full rounded-full ${color}`}
        />
      </div>
      <div className="flex justify-between text-[10px] text-[#9ca3af] dark:text-slate-500">
        <span>{pct.toFixed(0)}% terpakai</span>
        <span>{formatCurrency(Math.max(budget - spent, 0))} tersisa</span>
      </div>
    </div>
  );
}
