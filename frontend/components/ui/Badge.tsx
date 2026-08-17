"use client";
import { cn } from "@/lib/utils";
import { HTMLAttributes } from "react";

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: "genuine" | "warning" | "safe" | "primary" | "outline";
}

const variants: Record<string, string> = {
  genuine: "bg-emerald-50 text-emerald-700 border border-emerald-200",
  warning: "bg-red-50 text-[#FF1717] border border-red-200",
  safe:    "bg-emerald-50 text-emerald-700 border border-emerald-200",
  primary: "bg-[#f0f6f8] text-[#6F93A1] border border-[#daeaf0]",
  outline: "border border-[#e2ecf0] bg-transparent text-[#374151]",
};

export function Badge({ className, variant = "primary", children, ...props }: BadgeProps) {
  return (
    <span className={cn(
      "inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold",
      variants[variant], className
    )} {...props}>
      {children}
    </span>
  );
}
