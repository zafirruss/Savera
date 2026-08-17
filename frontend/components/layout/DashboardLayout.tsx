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
  Crown, Receipt, X, Menu,
} from "lucide-react";

const SIDEBAR_W = 72; // px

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
      {/* ── Mobile overlay ── */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-30 lg:hidden"
            onClick={() => setOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* ── Sidebar — fixed sepenuhnya, tidak masuk flex flow ── */}
      <aside className={`
        fixed top-0 left-0 bottom-0 z-40
        w-[72px] flex flex-col items-center
        bg-gradient-to-b from-[#6F93A1] via-[#5b859a] to-[#4A7B8C]
        py-5 gap-1
        transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]
        ${open ? "translate-x-0 shadow-2xl" : "-translate-x-full lg:translate-x-0"}
      `}>
        {/* Logo */}
        <Link href="/dashboard"
          className="w-11 h-11 rounded-2xl bg-white/20 hover:bg-white/30 flex items-center justify-center font-extrabold text-white text-base mb-5 flex-shrink-0 transition-all duration-200 shadow-lg"
        >S</Link>

        {/* Mobile close */}
        <button
          onClick={() => setOpen(false)}
          className="lg:hidden absolute top-4 right-2 text-white/70 hover:text-white p-1"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Nav icons */}
        <nav className="flex-1 flex flex-col items-center gap-1.5 overflow-y-auto py-1 w-full px-2" aria-label="Main navigation">
          {navItems.map((item, i) => {
            const active = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href));
            return (
              <motion.div
                key={item.href}
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.04, duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                className="w-full flex justify-center"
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
                  <span className="hidden lg:flex absolute left-[calc(100%+12px)] px-2.5 py-1.5 rounded-xl bg-[#2d4a57] text-white text-xs font-semibold whitespace-nowrap pointer-events-none opacity-0 group-hover:opacity-100 transition-all duration-150 z-50 shadow-xl items-center">
                    {item.label}
                  </span>
                </Link>
              </motion.div>
            );
          })}
        </nav>

        {/* PRO crown */}
        {user?.role === "STUDENT" && (
          <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.92 }}>
            <Link href="/upgrade" title="Upgrade PRO"
              className="w-11 h-11 rounded-2xl bg-amber-400/20 hover:bg-amber-400/35 flex items-center justify-center transition-all duration-200 mb-1"
            >
              <Crown className="w-5 h-5 text-amber-300" />
            </Link>
          </motion.div>
        )}

        {/* Avatar */}
        <motion.div whileHover={{ scale: 1.08 }}
          className="w-11 h-11 rounded-2xl bg-white/20 flex items-center justify-center text-white text-sm font-bold mb-1 cursor-default select-none"
        >
          {user?.name?.charAt(0).toUpperCase()}
        </motion.div>

        {/* Logout */}
        <motion.button whileHover={{ scale: 1.08 }} whileTap={{ scale: 0.92 }}
          onClick={confirmLogout} title={t.common.logout}
          className="w-11 h-11 rounded-2xl text-white/65 hover:text-red-300 hover:bg-red-400/20 flex items-center justify-center transition-colors"
        >
          <LogOut className="w-5 h-5" />
        </motion.button>
      </aside>

      {/* ── Topbar — fixed, offset dari sidebar di desktop ── */}
      <header className="fixed top-0 right-0 left-0 lg:left-[72px] z-20 h-14 flex items-center justify-between px-4 md:px-6 topbar-glass">
        {/* Hamburger */}
        <motion.button
          whileHover={{ scale: 1.08 }} whileTap={{ scale: 0.92 }}
          onClick={() => setOpen(true)}
          className="lg:hidden p-2 rounded-xl text-[#6b7280] dark:text-slate-400 hover:bg-[#f0f6f8] dark:hover:bg-[#1e2a3a] transition-colors"
        >
          <Menu className="w-5 h-5" />
        </motion.button>

        {/* Brand / page name */}
        <div className="flex items-center gap-2">
          <span className="hidden lg:block font-bold text-[#111827] dark:text-slate-100 text-base">SAVERA</span>
          <span className="lg:hidden text-sm font-semibold text-[#4A7B8C] dark:text-[#6F93A1]">
            {activeNav?.label ?? "SAVERA"}
          </span>
        </div>

        <div className="flex items-center gap-1.5 ml-auto">
          {/* Language */}
          {mounted && (
            <motion.button
              whileHover={{ scale: 1.08 }} whileTap={{ scale: 0.92 }}
              onClick={() => setLanguage(language === "id" ? "en" : "id")}
              title={language === "id" ? "Switch to English" : "Ganti ke Bahasa Indonesia"}
              className="w-9 h-9 rounded-xl bg-[#f0f6f8] dark:bg-[#1e2a3a] flex items-center justify-center text-xs font-bold text-[#6F93A1] hover:bg-[#daeaf0] dark:hover:bg-[#263850] transition-all duration-200 select-none border border-[#e2ecf0] dark:border-[#2a3a4e]"
            >
              {language === "id" ? "🇮🇩" : "🇬🇧"}
            </motion.button>
          )}

          {/* Theme */}
          {mounted && (
            <motion.button
              whileHover={{ scale: 1.08 }} whileTap={{ scale: 0.92 }}
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              className="w-9 h-9 rounded-xl bg-[#f0f6f8] dark:bg-[#1e2a3a] flex items-center justify-center text-[#6F93A1] hover:bg-[#daeaf0] dark:hover:bg-[#263850] transition-all duration-200"
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={theme}
                  initial={{ rotate: -90, opacity: 0, scale: 0.5 }}
                  animate={{ rotate: 0, opacity: 1, scale: 1 }}
                  exit={{ rotate: 90, opacity: 0, scale: 0.5 }}
                  transition={{ duration: 0.18 }}
                >
                  {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                </motion.span>
              </AnimatePresence>
            </motion.button>
          )}
          <NotificationBell />
        </div>
      </header>

      {/* ── Main content — offset topbar (pt-14) & sidebar (lg:pl-[72px]) ── */}
      <main className="pt-14 lg:pl-[72px] min-h-screen bg-[#F9FAFB] dark:bg-[#0f1723]">
        <div className="p-4 md:p-6 pb-24 lg:pb-6">
          <motion.div
            key={pathname}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          >
            <AuthGuard>{children}</AuthGuard>
          </motion.div>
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
