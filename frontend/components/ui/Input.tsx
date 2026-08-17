"use client";
import { cn } from "@/lib/utils";
import { InputHTMLAttributes, forwardRef, ReactNode } from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, leftIcon, rightIcon, ...props }, ref) => (
    <div className="space-y-1.5">
      {label && <label className="text-sm font-semibold text-[#374151]">{label}</label>}
      <div className="relative">
        {leftIcon && (
          <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6F93A1] pointer-events-none">
            {leftIcon}
          </div>
        )}
        <input
          ref={ref}
          className={cn(
            "flex h-11 w-full rounded-xl border border-[#e2ecf0] bg-[#f0f6f8]",
            "px-4 py-2 text-sm text-[#111827] placeholder:text-[#9ca3af]",
            "focus-visible:outline-none focus-visible:border-[#6F93A1] focus-visible:ring-2 focus-visible:ring-[#6F93A1]/20",
            "disabled:cursor-not-allowed disabled:opacity-50 transition-all",
            "dark:bg-[#1e2a3a] dark:border-[#2a3a4e] dark:text-slate-100",
            leftIcon && "pl-10",
            rightIcon && "pr-10",
            error && "border-[#FF1717] focus-visible:ring-[#FF1717]/20",
            className
          )}
          {...props}
        />
        {rightIcon && (
          <div className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#9ca3af]">
            {rightIcon}
          </div>
        )}
      </div>
      {error && <p className="text-xs text-[#FF1717]">{error}</p>}
    </div>
  )
);
Input.displayName = "Input";
