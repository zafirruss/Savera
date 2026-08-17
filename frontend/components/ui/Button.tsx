"use client";
import { cn } from "@/lib/utils";
import { ButtonHTMLAttributes, forwardRef } from "react";
import { Loader2 } from "lucide-react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "danger" | "success";
  size?: "sm" | "md" | "lg" | "icon";
  loading?: boolean;
}

const variants: Record<string, string> = {
  primary:   "bg-[#6F93A1] hover:bg-[#4A7B8C] text-white shadow-sm hover:shadow-[0_4px_16px_rgba(111,147,161,0.35)] transition-all",
  secondary: "bg-[#f0f6f8] hover:bg-[#daeaf0] text-[#3d6576] border border-[#e2ecf0]",
  outline:   "bg-transparent border-[1.5px] border-[#6F93A1] text-[#6F93A1] hover:bg-[rgba(111,147,161,0.08)]",
  ghost:     "bg-transparent text-[#6F93A1] hover:bg-[rgba(111,147,161,0.08)]",
  danger:    "bg-[#FF1717] hover:bg-[#cc0000] text-white shadow-sm",
  success:   "bg-emerald-500 hover:bg-emerald-600 text-white shadow-sm",
};

const sizes: Record<string, string> = {
  sm:   "h-8 px-3 text-xs rounded-xl",
  md:   "h-10 px-5 text-sm rounded-xl",
  lg:   "h-12 px-8 text-[15px] rounded-2xl",
  icon: "h-10 w-10 rounded-xl",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", loading, disabled, children, ...props }, ref) => (
    <button
      ref={ref}
      disabled={disabled || loading}
      className={cn(
        "inline-flex items-center justify-center font-semibold transition-all duration-200",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6F93A1]/40",
        "disabled:pointer-events-none disabled:opacity-50 cursor-pointer",
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
      {children}
    </button>
  )
);
Button.displayName = "Button";
