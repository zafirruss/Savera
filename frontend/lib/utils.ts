import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency", currency: "IDR",
    minimumFractionDigits: 0, maximumFractionDigits: 0,
  }).format(amount);
}

export function formatCurrencyShort(amount: number): string {
  if (amount >= 1000000) return `Rp ${(amount / 1000000).toFixed(1)}jt`;
  if (amount >= 1000) return `Rp ${(amount / 1000).toFixed(0)}rb`;
  return `Rp ${amount}`;
}

export function formatDate(date: string | Date, options?: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric", month: "long", year: "numeric", ...options,
  }).format(new Date(date));
}

export function formatDateShort(date: string | Date): string {
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit", month: "short", year: "numeric",
  }).format(new Date(date));
}

export function getCurrentMonth(): { month: number; year: number; monthName: string } {
  const now = new Date();
  const monthNames = ["Januari","Februari","Maret","April","Mei","Juni","Juli","Agustus","September","Oktober","November","Desember"];
  return { month: now.getMonth() + 1, year: now.getFullYear(), monthName: monthNames[now.getMonth()] };
}

export function getGreeting(): string {
  const h = new Date().getHours();
  if (h < 12) return "Selamat Pagi";
  if (h < 15) return "Selamat Siang";
  if (h < 18) return "Selamat Sore";
  return "Selamat Malam";
}

export const CATEGORY_LABELS: Record<string, string> = {
  MAKAN: "Makan", MINUM: "Minum", TRANSPORT: "Transport", KOS: "Kos",
  KULIAH: "Kuliah", INTERNET: "Internet", BELANJA: "Belanja",
  HIBURAN: "Hiburan", KESEHATAN: "Kesehatan", LAINNYA: "Lainnya",
};

// Icon names map to Lucide icon keys — used by CategoryIcon component
export const CATEGORY_ICONS: Record<string, string> = {
  MAKAN:     "Utensils",
  MINUM:     "Coffee",
  TRANSPORT: "Bus",
  KOS:       "Home",
  KULIAH:    "BookOpen",
  INTERNET:  "Wifi",
  BELANJA:   "ShoppingBag",
  HIBURAN:   "Gamepad2",
  KESEHATAN: "HeartPulse",
  LAINNYA:   "Package",
};

// Mockup-accurate category colors (teal/muted palette)
export const CATEGORY_COLORS: Record<string, string> = {
  MAKAN:     "#6F93A1",
  MINUM:     "#4A7B8C",
  TRANSPORT: "#10B981",
  KOS:       "#F59E0B",
  KULIAH:    "#8B5CF6",
  INTERNET:  "#06B6D4",
  BELANJA:   "#EC4899",
  HIBURAN:   "#F97316",
  KESEHATAN: "#14B8A6",
  LAINNYA:   "#94A3B8",
};

export function getStatusColor(status: string): string {
  return { AMAN: "text-emerald-600", WASPADA: "text-amber-500", KRITIS: "text-red-600" }[status] || "text-gray-500";
}

export function getStatusBadgeClass(status: string): string {
  return { AMAN: "badge-safe", WASPADA: "badge-warning", KRITIS: "badge-warning" }[status] || "badge-genuine";
}

export function getBehaviorColor(label: string): string {
  return { HEMAT: "text-emerald-600", NORMAL: "text-[#6F93A1]", BOROS: "text-red-600" }[label] || "text-gray-500";
}
