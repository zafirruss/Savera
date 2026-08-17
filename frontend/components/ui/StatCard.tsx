"use client";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { LucideIcon, TrendingUp, TrendingDown } from "lucide-react";

interface StatCardProps {
  title: string;
  value: string;
  subtitle?: string;
  icon: LucideIcon;
  iconColor?: string;
  iconBg?: string;
  trend?: { value: number; label: string };
  variant?: "default" | "teal" | "green" | "red";
  delay?: number;
  className?: string;
}

const variantStyles: Record<string, string> = {
  default: "bg-white dark:bg-[#16202e] border border-[#e2ecf0] dark:border-[#2a3a4e]",
  teal:    "bg-gradient-to-br from-[#6F93A1] to-[#4A7B8C] text-white border-0",
  green:   "bg-gradient-to-br from-emerald-500 to-emerald-600 text-white border-0",
  red:     "bg-gradient-to-br from-[#FF1717] to-[#cc0000] text-white border-0",
};

export function StatCard({
  title, value, subtitle, icon: Icon,
  iconColor = "text-[#6F93A1]", iconBg = "bg-[#f0f6f8] dark:bg-[#1e2a3a]",
  trend, variant = "default", delay = 0, className,
}: StatCardProps) {
  const isColored = variant !== "default";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4 }}
      className={cn("rounded-3xl p-5 shadow-card", variantStyles[variant], className)}
    >
      <div className="flex items-start justify-between mb-4">
        <div className={cn("w-11 h-11 rounded-2xl flex items-center justify-center",
          isColored ? "bg-white/20" : iconBg
        )}>
          <Icon className={cn("w-5 h-5", isColored ? "text-white" : iconColor)} />
        </div>
        {trend && (
          <div className={cn("flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-xl",
            isColored
              ? trend.value >= 0 ? "bg-white/20 text-white" : "bg-white/20 text-white"
              : trend.value >= 0 ? "bg-emerald-50 text-emerald-600" : "bg-red-50 text-[#FF1717]"
          )}>
            {trend.value >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
            {Math.abs(trend.value)}%
          </div>
        )}
      </div>
      <p className={cn("text-xs font-medium mb-1", isColored ? "text-white/80" : "text-[#6b7280]")}>{title}</p>
      <p className={cn("text-2xl font-bold tracking-tight font-mono", isColored ? "text-white" : "text-[#111827] dark:text-slate-100")}>{value}</p>
      {subtitle && <p className={cn("text-xs mt-1", isColored ? "text-white/70" : "text-[#9ca3af] dark:text-slate-500")}>{subtitle}</p>}
    </motion.div>
  );
}
