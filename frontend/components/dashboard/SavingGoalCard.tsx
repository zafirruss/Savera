"use client";
import { motion } from "framer-motion";
import { SavingGoal } from "@/types";
import { formatCurrency } from "@/lib/utils";
import { Target, CheckCircle, Calendar } from "lucide-react";

function toNum(v: any): number {
  return typeof v === "number" ? v : parseFloat(String(v)) || 0;
}

export default function SavingGoalCard({ goal, delay = 0 }: { goal: SavingGoal; delay?: number }) {
  const target    = toNum(goal.targetAmount);
  const current   = toNum(goal.currentAmount);
  const pct       = target > 0 ? Math.min((current / target) * 100, 100) : 0;
  const remaining = Math.max(target - current, 0);
  const daysLeft  = goal.deadline
    ? Math.ceil((new Date(goal.deadline).getTime() - Date.now()) / 86400000)
    : null;

  return (
    <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay }}
      className="bg-white dark:bg-[#16202e] rounded-3xl border border-[#e2ecf0] dark:border-[#2a3a4e] p-5 shadow-card">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-2xl flex items-center justify-center ${goal.isCompleted ? "bg-emerald-50" : "bg-[#f0f6f8] dark:bg-[#1e2a3a]"}`}>
            {goal.isCompleted
              ? <CheckCircle className="w-5 h-5 text-emerald-600" />
              : <Target className="w-5 h-5 text-[#6F93A1]" />
            }
          </div>
          <div>
            <p className="font-semibold text-[#111827] dark:text-slate-100 text-sm leading-tight">{goal.name}</p>
            {goal.isCompleted && <span className="text-[10px] text-emerald-600 font-semibold">✓ Tercapai!</span>}
          </div>
        </div>
        <span className={`text-sm font-bold ${goal.isCompleted ? "text-emerald-600" : "text-[#6F93A1]"}`}>{pct.toFixed(0)}%</span>
      </div>

      <div className="space-y-1.5 mb-3">
        <div className="h-2 bg-[#f0f6f8] dark:bg-[#1e2a3a] rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${pct}%` }}
            transition={{ duration: 0.8, delay: delay + 0.2, ease: "easeOut" }}
            className={`h-full rounded-full ${
              goal.isCompleted
                ? "bg-gradient-to-r from-emerald-400 to-emerald-500"
                : "bg-gradient-to-r from-[#6F93A1] to-[#4A7B8C]"
            }`}
          />
        </div>
        <div className="flex justify-between text-[10px] text-[#9ca3af] dark:text-slate-500">
          <span>{formatCurrency(current)}</span>
          <span>{formatCurrency(target)}</span>
        </div>
      </div>

      <div className="flex items-center justify-between text-xs text-[#9ca3af] dark:text-slate-500">
        <span>Sisa: <span className="font-semibold text-[#374151] dark:text-slate-300">{formatCurrency(remaining)}</span></span>
        {daysLeft !== null && (
          <span className={`flex items-center gap-1 ${daysLeft < 30 && daysLeft >= 0 ? "text-amber-500" : daysLeft < 0 ? "text-[#FF1717]" : ""}`}>
            <Calendar className="w-3 h-3" />
            {daysLeft > 0 ? `${daysLeft} hari lagi` : daysLeft === 0 ? "Hari ini!" : "Terlambat!"}
          </span>
        )}
      </div>
    </motion.div>
  );
}
