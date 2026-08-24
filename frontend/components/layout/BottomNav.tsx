"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard, ArrowUpDown, PiggyBank, BarChart3, Menu,
  PieChart, Trophy, Crown, Settings, Bell,
  type LucideIcon,
} from "lucide-react";
import { useState } from "react";
import { useTranslation } from "@/lib/i18n";

export default function BottomNav() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const { t } = useTranslation();

  const mainNav = [
    { href: "/dashboard",    icon: LayoutDashboard, label: t.nav.home        },
    { href: "/transactions", icon: ArrowUpDown,     label: t.nav.transactions },
    { href: "/savings",      icon: PiggyBank,       label: t.nav.savings      },
    { href: "/analytics",    icon: BarChart3,       label: t.nav.analytics    },
  ];

  const moreNav: { href: string; icon: LucideIcon; label: string; color: string; bg: string }[] = [
    { href: "/budget",                  icon: PieChart,  label: t.nav.budget,        color: "text-[#6F93A1]",  bg: "bg-[#6F93A1]/10"                     },
    { href: "/achievements",            icon: Trophy,    label: t.nav.achievements,  color: "text-amber-500",  bg: "bg-amber-50 dark:bg-amber-500/10"     },
    { href: "/upgrade",                 icon: Crown,     label: t.nav.pro,           color: "text-amber-400",  bg: "bg-amber-50 dark:bg-amber-500/10"     },
    { href: "/settings",                icon: Settings,  label: t.nav.settings,      color: "text-[#6F93A1]",  bg: "bg-[#f0f6f8] dark:bg-[#1e2a3a]"      },
    { href: "/dashboard/notifications", icon: Bell,      label: t.nav.notifications, color: "text-[#6F93A1]",  bg: "bg-[#f0f6f8] dark:bg-[#1e2a3a]"      },
  ];

  return (
    <>
      {/* Backdrop — CSS opacity transition */}
      {menuOpen && (
        <div
          className="fixed inset-0 bg-black/25 z-40 lg:hidden bottom-nav-backdrop"
          style={{ backdropFilter: "blur(4px)", WebkitBackdropFilter: "blur(4px)" }}
          onClick={() => setMenuOpen(false)}
        />
      )}

      {/* Bottom nav bar */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 lg:hidden bottom-nav safe-area-inset-bottom">
        <div className="flex items-center justify-around px-2 py-1.5">
          {mainNav.map((item) => {
            const active = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`
                  relative flex flex-col items-center gap-0.5 px-3 py-2 rounded-2xl
                  transition-all duration-200 min-w-[52px]
                  ${active ? "text-[#6F93A1]" : "text-[#9ca3af] dark:text-slate-500"}
                `}
              >
                {/* Active pill — CSS, no layoutId */}
                {active && (
                  <span className="absolute inset-0 bg-[#6F93A1]/10 dark:bg-[#6F93A1]/15 rounded-2xl" />
                )}
                <span className={`relative transition-transform duration-200 ${active ? "scale-115 -translate-y-px" : "scale-100"}`}>
                  <item.icon className="w-5 h-5" strokeWidth={active ? 2.5 : 2} />
                </span>
                <span className={`text-[10px] font-semibold truncate max-w-[56px] text-center relative z-10 transition-all duration-200 ${active ? "text-[#6F93A1]" : ""}`}>
                  {item.label}
                </span>
              </Link>
            );
          })}

          {/* More button */}
          <button
            onClick={() => setMenuOpen(true)}
            className={`flex flex-col items-center gap-0.5 px-3 py-2 rounded-2xl min-w-[52px] transition-all duration-200 active:scale-90 ${
              menuOpen ? "text-[#6F93A1] bg-[#6F93A1]/10" : "text-[#9ca3af] dark:text-slate-500"
            }`}
          >
            <span className={`transition-transform duration-200 ${menuOpen ? "rotate-90" : "rotate-0"}`}>
              <Menu className="w-5 h-5" />
            </span>
            <span className="text-[10px] font-semibold">{t.nav.more}</span>
          </button>
        </div>
      </nav>

      {/* More drawer — CSS slide-up transition */}
      <div
        className={`
          fixed bottom-0 left-0 right-0 z-50 lg:hidden
          bg-white dark:bg-[#16202e] rounded-t-[2rem]
          border-t border-[#e2ecf0] dark:border-[#2a3a4e]
          p-6 pb-10 shadow-2xl
          bottom-drawer
          ${menuOpen ? "bottom-drawer-open" : ""}
        `}
      >
        {/* Drag handle */}
        <div className="w-10 h-1 bg-[#e2ecf0] dark:bg-[#2a3a4e] rounded-full mx-auto mb-5" />
        <p className="text-xs font-bold text-[#9ca3af] dark:text-slate-500 uppercase tracking-widest mb-4">{t.nav.more}</p>
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
          {moreNav.map((item, i) => (
            <div
              key={item.href}
              className="nav-item-enter"
              style={{ animationDelay: `${i * 40}ms` }}
            >
              <Link
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="flex flex-col items-center gap-2 p-3 rounded-2xl bg-[#f8fafc] dark:bg-[#1e2a3a] hover:bg-[#daeaf0] dark:hover:bg-[#263850] transition-all duration-200 active:scale-95"
              >
                <div className={`w-11 h-11 rounded-2xl ${item.bg} flex items-center justify-center`}>
                  <item.icon className={`w-5 h-5 ${item.color}`} />
                </div>
                <span className="text-[11px] font-semibold text-center leading-tight text-[#374151] dark:text-slate-300">{item.label}</span>
              </Link>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
