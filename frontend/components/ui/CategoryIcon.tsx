import {
  Utensils, Coffee, Bus, Home, BookOpen, Wifi,
  ShoppingBag, Gamepad2, HeartPulse, Package,
  TrendingUp, LucideIcon,
} from "lucide-react";
import { CATEGORY_ICONS, CATEGORY_COLORS } from "@/lib/utils";

const ICON_MAP: Record<string, LucideIcon> = {
  Utensils, Coffee, Bus, Home, BookOpen, Wifi,
  ShoppingBag, Gamepad2, HeartPulse, Package, TrendingUp,
};

interface CategoryIconProps {
  category: string;
  size?: number;
  className?: string;
  /** If true, wraps icon in a colored rounded box */
  boxed?: boolean;
}

export function CategoryIcon({ category, size = 16, className = "", boxed = false }: CategoryIconProps) {
  const iconName = CATEGORY_ICONS[category] || "Package";
  const Icon = ICON_MAP[iconName] || Package;
  const color = CATEGORY_COLORS[category] || "#6F93A1";

  if (boxed) {
    return (
      <div
        className={`flex items-center justify-center rounded-2xl flex-shrink-0 ${className}`}
        style={{ backgroundColor: `${color}18`, width: size * 2.25, height: size * 2.25 }}
      >
        <Icon style={{ width: size, height: size, color }} />
      </div>
    );
  }

  return <Icon style={{ width: size, height: size, color }} className={`flex-shrink-0 ${className}`} />;
}

/** Income icon — always TrendingUp in emerald */
export function IncomeIcon({ size = 16, className = "" }: { size?: number; className?: string }) {
  return (
    <div
      className={`flex items-center justify-center rounded-2xl flex-shrink-0 ${className}`}
      style={{ backgroundColor: "#10b98118", width: size * 2.25, height: size * 2.25 }}
    >
      <TrendingUp style={{ width: size, height: size, color: "#10b981" }} />
    </div>
  );
}
