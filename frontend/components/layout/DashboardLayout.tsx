"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { useTheme } from "next-themes";
import { useAuthStore } from "@/store/authStore";
import { useLanguageStore } from "@/store/languageStore";
import { useTranslation } from "@/lib/i18n";
import AuthGuard from "@/components/layout/AuthGuard";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import BackToTop from "@/components/ui/BackToTop";
import BottomNav from "@/components/layout/BottomNav";
import NotificationBell from "@/components/layout/NotificationBell";
import {
  LayoutDashboard, ArrowUpDown, PiggyBank, BarChart3,
  LogOut, Sun, Moon, Users, BarChart2, Trophy, Settings,
  Crown, X, Menu,
} from "lucide-react";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router    = useRouter();
  const { user, logout } = useAuthStore();
  const { theme, setTheme } = useTheme();
  const { language, setLanguage } = useLanguageStore();
  const { t } = useTranslation();
  const [open, setOpen]       = useState(false);
  const [mounted, setMounted] = useState(false);
  const [logoutDialog, setLogoutDialog] = useState(false);
  useEffect(() => setMounted(true), []);

  const studentNav = [
    { href: "/dashboard",    icon: LayoutDashboard, label: t.nav.dashboard    },
    { href: "/transactions", icon: ArrowUpDown,     label: t.nav.transactions },
    { href: "/savings",      icon: PiggyBank,       label: t.nav.savings      },
    { href: "/budget",       icon: BarChart2,       label: t.nav.budget       },
    { href: "/analytics",   icon: BarChart3,       label: t.nav.analytics    },
    { href: "/achievements", icon: Trophy,          label: t.nav.achievements },
    { href: "/settings",    icon: Settings,        label: t.nav.settings     },
  ];
  const parentNav = [
    { href: "/parent",                  icon: Users,     label: t.nav.overview      },
    { href: "/dashboard/notifications", icon: BarChart3, label: t.nav.notifications },
    { href: "/settings",                icon: Settings,  label: t.nav.settings      },
  ];
  const adminNav = [{ href: "/admin", icon: LayoutDashboard, label: "Admin Panel" }];

  const navItems = user?.role === "PARENT" ? parentNav : user?.role === "ADMIN" ? adminNav : studentNav;
  const handleLogout  = () => { logout(); router.push("/"); };
  const confirmLogout = () => setLogoutDialog(true);

  const activeNav = navItems.find(
    item => pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href))
  );

  return (
    <>
      {/* ── Mobile overlay — CSS transition, bukan framer-motion ── */}
      {open && (
        <div
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-30 lg:hidden layout-overlay"
          onClick={() => setOpen(false)}
        />
      )}

      {/* ── Sidebar ── */}
      <aside className={`
        fixed top-0 left-0 bottom-0 z-40
        w-[72px] flex flex-col items-center
        bg-gradient-to-b from-[#6F93A1] via-[#5b859a] to-[#4A7B8C]
        py-5 gap-1
        sidebar-slide
        ${open ? "sidebar-open" : ""}
      `}>
        {/* Logo */}
        <Link href="/dashboard"
          className="w-11 h-11 rounded-2xl bg-white/20 hover:bg-white/30 flex items-center justify-center font-extrabold text-white text-base mb-5 flex-shrink-0 transition-all duration-200 shadow-lg"
        >S</Link>

        {/* Mobile close */}
        <button
          onClick={() => setOpen(false)}
          className="lg:hidden absolute top-4 right-2 text-white/70 hover:text-white p-1 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Nav icons — CSS stagger animation */}
        <nav className="flex-1 flex flex-col items-center gap-1.5 overflow-y-auto py-1 w-full px-2" aria-label="Main navigation">
          {navItems.map((item, i) => {
            const active = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href));
            return (
              <div
                key={item.href}
                className="w-full flex justify-center nav-item-enter"
                style={{ animationDelay: `${i * 40}ms` }}
              >
                <Link
                  href={item.href}
                  onClick={() => setOpen(false)}
                  title={item.label}
                  className={`
                    relative w-11 h-11 rounded-2xl flex items-center justify-center
                    transition-all duration-200 group
                    ${active
                      ? "bg-white text-[#4A7B8C] shadow-lg scale-105"
                      : "text-white/65 hover:text-white hover:bg-white/15 hover:scale-105"}
                  `}
                >
                  <item.icon className="w-5 h-5" />
                  {/* Tooltip */}
                  <span className="hidden lg:flex absolute left-[calc(100%+12px)] px-2.5 py-1.5 rounded-xl bg-[#2d4a57] text-white text-xs font-semibold whitespace-nowrap pointer-events-none opacity-0 group-hover:opacity-100 transition-all duration-150 z-50 shadow-xl items-center">
                    {item.label}
                  </span>
                </Link>
              </div>
            );
          })}
        </nav>

        {/* PRO crown — CSS hover, no motion wrapper */}
        {user?.role === "STUDENT" && (
          <Link href="/upgrade" title="Upgrade PRO"
            className="w-11 h-11 rounded-2xl bg-amber-400/20 hover:bg-amber-400/35 flex items-center justify-center transition-all duration-200 mb-1 hover:scale-110 active:scale-95"
          >
            <Crown className="w-5 h-5 text-amber-300" />
          </Link>
        )}

        {/* Avatar */}
        <div className="w-11 h-11 rounded-2xl bg-white/20 flex items-center justify-center text-white text-sm font-bold mb-1 cursor-default select-none">
          {user?.name?.charAt(0).toUpperCase()}
        </div>

        {/* Logout */}
        <button
          onClick={confirmLogout}
          title={t.common.logout}
          className="w-11 h-11 rounded-2xl text-white/65 hover:text-red-300 hover:bg-red-400/20 flex items-center justify-center transition-colors hover:scale-110 active:scale-95 transition-transform duration-150"
        >
          <LogOut className="w-5 h-5" />
        </button>
      </aside>

      {/* ── Topbar ── */}
      <header className="fixed top-0 right-0 left-0 lg:left-[72px] z-20 h-14 flex items-center justify-between px-4 md:px-6 topbar-glass">
        {/* Hamburger */}
        <button
          onClick={() => setOpen(true)}
          className="lg:hidden p-2 rounded-xl text-[#6b7280] dark:text-slate-400 hover:bg-[#f0f6f8] dark:hover:bg-[#1e2a3a] transition-colors active:scale-95 transition-transform duration-100"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Brand / page name */}
        <div className="flex items-center gap-2">
          <span className="hidden lg:block font-bold text-[#111827] dark:text-slate-100 text-base">SAVERA</span>
          <span className="lg:hidden text-sm font-semibold text-[#4A7B8C] dark:text-[#6F93A1]">
            {activeNav?.label ?? "SAVERA"}
          </span>
        </div>

        <div className="flex items-center gap-1.5 ml-auto">
          {/* Language toggle */}
          {mounted && (
            <button
              onClick={() => setLanguage(language === "id" ? "en" : "id")}
              title={language === "id" ? "Switch to English" : "Ganti ke Bahasa Indonesia"}
              className="w-9 h-9 rounded-xl bg-[#f0f6f8] dark:bg-[#1e2a3a] flex items-center justify-center text-xs font-bold text-[#6F93A1] hover:bg-[#daeaf0] dark:hover:bg-[#263850] transition-all duration-200 select-none border border-[#e2ecf0] dark:border-[#2a3a4e] hover:scale-110 active:scale-95"
            >
              {language === "id" ? "🇮🇩" : "🇬🇧"}
            </button>
          )}

          {/* Theme toggle */}
          {mounted && (
            <button
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              className="w-9 h-9 rounded-xl bg-[#f0f6f8] dark:bg-[#1e2a3a] flex items-center justify-center text-[#6F93A1] hover:bg-[#daeaf0] dark:hover:bg-[#263850] transition-all duration-200 hover:scale-110 active:scale-95 overflow-hidden"
            >
              {/* Simple fade swap — no AnimatePresence needed */}
              <span key={theme} className="theme-icon-enter">
                {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </span>
            </button>
          )}
          <NotificationBell />
        </div>
      </header>

      {/* ── Main content ── */}
      <main className="pt-14 lg:pl-[72px] min-h-screen bg-[#F9FAFB] dark:bg-[#0f1723]">
        <div className="p-4 md:p-6 pb-24 lg:pb-6">
          {/* Page enter animation via CSS — same effect, no framer-motion */}
          <div key={pathname} className="page-enter">
            <AuthGuard>{children}</AuthGuard>
          </div>
        </div>
      </main>

      <BottomNav />
      <BackToTop />
      <ConfirmDialog
        isOpen={logoutDialog}
        title={t.common.logoutTitle}
        message={t.common.logoutMessage}
        confirmLabel={t.common.logoutConfirm}
        cancelLabel={t.common.cancel}
        variant="warning"
        onConfirm={handleLogout}
        onCancel={() => setLogoutDialog(false)}
      />
    </>
  );
}
