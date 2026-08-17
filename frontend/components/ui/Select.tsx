"use client";
import { cn } from "@/lib/utils";
import { SelectHTMLAttributes, forwardRef } from "react";
import { ChevronDown } from "lucide-react";

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  options: { value: string; label: string }[];
  placeholder?: string;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, label, error, options, placeholder, ...props }, ref) => (
    <div className="space-y-1.5">
      {label && <label className="text-sm font-semibold text-[#374151]">{label}</label>}
      <div className="relative">
        <select
          ref={ref}
          className={cn(
            "flex h-11 w-full appearance-none rounded-xl border border-[#e2ecf0] bg-[#f0f6f8]",
            "px-4 py-2 pr-10 text-sm text-[#111827]",
            "focus-visible:outline-none focus-visible:border-[#6F93A1] focus-visible:ring-2 focus-visible:ring-[#6F93A1]/20",
            "disabled:cursor-not-allowed disabled:opacity-50 transition-all",
            "dark:bg-[#1e2a3a] dark:border-[#2a3a4e] dark:text-slate-100",
            error && "border-[#FF1717]",
            className
          )}
          {...props}
        >
          {placeholder && <option value="">{placeholder}</option>}
          {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
        <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6F93A1] pointer-events-none" />
      </div>
      {error && <p className="text-xs text-[#FF1717]">{error}</p>}
    </div>
  )
);
Select.displayName = "Select";
