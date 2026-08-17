"use client";
import { ShieldCheck, AlertTriangle, AlertCircle } from "lucide-react";

interface Props { status: "AMAN" | "WASPADA" | "KRITIS"; size?: "sm" | "md" | "lg"; }

const config = {
  AMAN:    { icon: ShieldCheck,   label: "Status Aman",    cls: "bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/20" },
  WASPADA: { icon: AlertTriangle, label: "Status Waspada", cls: "bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-500/20" },
  KRITIS:  { icon: AlertCircle,   label: "Status Kritis",  cls: "bg-red-50 dark:bg-red-500/10 text-[#FF1717] dark:text-red-400 border border-red-200 dark:border-red-500/20" },
};
const sizes = { sm: "text-[10px] px-2 py-0.5", md: "text-xs px-3 py-1", lg: "text-sm px-4 py-1.5" };

export default function FinancialStatusBadge({ status, size = "md" }: Props) {
  const { icon: Icon, label, cls } = config[status];
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full font-semibold ${cls} ${sizes[size]}`}>
      <Icon className="w-3 h-3" /> {label}
    </span>
  );
}
