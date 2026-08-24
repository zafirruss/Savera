"use client";
import { useEffect, useRef, useMemo } from "react";

/**
 * Easing: easeOutExpo — smooth tanpa framer-motion.
 */
function easeOutExpo(t: number): number {
  return t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
}

/** Format number ke string dengan formatter atau default toLocaleString */
function formatValue(v: number, formatter?: (v: number) => string, prefix = "", suffix = ""): string {
  return prefix + (formatter ? formatter(v) : Math.round(v).toLocaleString("id-ID")) + suffix;
}

interface AnimatedCounterProps {
  value: number;
  duration?: number;
  prefix?: string;
  suffix?: string;
  formatter?: (v: number) => string;
  className?: string;
}

/**
 * AnimatedCounter — animasi hanya sekali saat pertama masuk viewport.
 * Pada refresh berikutnya, langsung tampilkan nilai akhir tanpa animasi
 * dari 0 supaya saldo tidak terkesan "berubah" saat refresh.
 */
export function AnimatedCounter({
  value,
  duration = 1000,
  prefix = "",
  suffix = "",
  formatter,
  className = "",
}: AnimatedCounterProps) {
  const ref       = useRef<HTMLSpanElement>(null);
  const rafRef    = useRef<number>(0);
  const hasRun    = useRef(false);
  const prevValue = useRef<number | null>(null);

  // Formatter yang stabil — tidak dibuat ulang tiap render
  const fmt = useMemo(() => formatter, []); // eslint-disable-line

  useEffect(() => {
    const el = ref.current;
    if (!el || value === undefined) return;

    // Jika value tidak berubah dari sebelumnya, jangan re-animasi
    if (prevValue.current === value) return;

    const from = prevValue.current ?? 0; // mulai dari nilai sebelumnya, bukan 0
    prevValue.current = value;

    // Jika ini bukan pertama kali (hasRun sudah true) dan selisih kecil
    // (mis: hanya update dari cache), langsung set tanpa animasi
    if (hasRun.current && Math.abs(value - from) < 1) {
      el.textContent = formatValue(value, fmt, prefix, suffix);
      return;
    }

    // Batalkan animasi sebelumnya jika masih jalan
    if (rafRef.current) cancelAnimationFrame(rafRef.current);

    // Jika sudah pernah animasi sebelumnya, tampilkan langsung (refresh scenario)
    // hanya animasikan saat pertama kali masuk viewport
    if (hasRun.current) {
      el.textContent = formatValue(value, fmt, prefix, suffix);
      return;
    }

    // Pertama kali: gunakan IntersectionObserver
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || hasRun.current) return;
        hasRun.current = true;
        observer.disconnect();

        const start = performance.now();

        const tick = (now: number) => {
          const elapsed  = now - start;
          const progress = Math.min(elapsed / duration, 1);
          const eased    = easeOutExpo(progress);
          const current  = from + eased * (value - from);

          el.textContent = formatValue(current, fmt, prefix, suffix);

          if (progress < 1) {
            rafRef.current = requestAnimationFrame(tick);
          } else {
            // Pastikan nilai akhir tepat (tidak ada floating point error)
            el.textContent = formatValue(value, fmt, prefix, suffix);
          }
        };

        rafRef.current = requestAnimationFrame(tick);
      },
      { threshold: 0.1, rootMargin: "0px 0px -20px 0px" }
    );

    observer.observe(el);

    return () => {
      observer.disconnect();
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [value]); // eslint-disable-line

  // Render awal: tampilkan nilai final langsung (bukan 0)
  // sehingga saat SSR/hydration tidak ada flash ke "0"
  const initialDisplay = formatValue(value || 0, formatter, prefix, suffix);

  return (
    <span ref={ref} className={className}>
      {initialDisplay}
    </span>
  );
}

/**
 * Pre-configured counter untuk Rupiah singkat (Rp 1,2 jt).
 */
export function CurrencyCounter({
  value,
  className = "",
  duration = 1000,
}: {
  value: number;
  className?: string;
  duration?: number;
}) {
  const formatter = useMemo(() => (v: number) => {
    const n = Math.round(v);
    if (n >= 1_000_000) return `Rp ${(n / 1_000_000).toFixed(n % 1_000_000 === 0 ? 0 : 1)} jt`;
    if (n >= 1_000)     return `Rp ${(n / 1_000).toFixed(0)} rb`;
    return `Rp ${n.toLocaleString("id-ID")}`;
  }, []);

  return (
    <AnimatedCounter
      value={value}
      duration={duration}
      formatter={formatter}
      className={className}
    />
  );
}

/**
 * Full currency counter (Rp 1.250.000 — tanpa singkatan).
 */
export function FullCurrencyCounter({
  value,
  className = "",
  duration = 1000,
}: {
  value: number;
  className?: string;
  duration?: number;
}) {
  // Buat satu instance Intl.NumberFormat yang di-share via useMemo
  const fmt = useMemo(() => new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }), []);

  const formatter = useMemo(() => (v: number) => fmt.format(Math.round(v)), [fmt]);

  return (
    <AnimatedCounter
      value={value}
      duration={duration}
      formatter={formatter}
      className={className}
    />
  );
}
