"use client";
import { useEffect, useRef } from "react";
import { useInView, animate } from "framer-motion";

interface AnimatedCounterProps {
  value: number;
  duration?: number;
  prefix?: string;
  suffix?: string;
  formatter?: (v: number) => string;
  className?: string;
}

/**
 * Animates a number from 0 to `value` when it enters the viewport.
 * Accepts an optional custom `formatter` — if not provided, uses plain number.
 */
export function AnimatedCounter({
  value,
  duration = 1.2,
  prefix = "",
  suffix = "",
  formatter,
  className = "",
}: AnimatedCounterProps) {
  const ref  = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -40px 0px" });

  useEffect(() => {
    if (!inView || !ref.current) return;
    const el = ref.current;

    const controls = animate(0, value, {
      duration,
      ease: [0.22, 1, 0.36, 1],
      onUpdate(v) {
        el.textContent = prefix + (formatter ? formatter(v) : Math.round(v).toLocaleString("id-ID")) + suffix;
      },
    });
    return () => controls.stop();
  }, [inView, value, duration, prefix, suffix, formatter]);

  return (
    <span ref={ref} className={className}>
      {prefix}{formatter ? formatter(0) : "0"}{suffix}
    </span>
  );
}

/**
 * Pre-configured counter for Rupiah currency.
 * Animates from Rp 0 to the target value.
 */
export function CurrencyCounter({
  value,
  className = "",
  duration = 1.2,
}: {
  value: number;
  className?: string;
  duration?: number;
}) {
  return (
    <AnimatedCounter
      value={value}
      duration={duration}
      formatter={(v) => {
        // Round to nearest integer and format
        const n = Math.round(v);
        if (n >= 1_000_000) {
          return `Rp ${(n / 1_000_000).toFixed(n % 1_000_000 === 0 ? 0 : 1)} jt`;
        }
        if (n >= 1_000) {
          return `Rp ${(n / 1_000).toFixed(0)} rb`;
        }
        return `Rp ${n.toLocaleString("id-ID")}`;
      }}
      className={className}
    />
  );
}

/**
 * Full currency counter (Rp 1.250.000 format — no abbreviation)
 */
export function FullCurrencyCounter({
  value,
  className = "",
  duration = 1.4,
}: {
  value: number;
  className?: string;
  duration?: number;
}) {
  return (
    <AnimatedCounter
      value={value}
      duration={duration}
      formatter={(v) =>
        new Intl.NumberFormat("id-ID", {
          style: "currency",
          currency: "IDR",
          maximumFractionDigits: 0,
        }).format(Math.round(v))
      }
      className={className}
    />
  );
}
