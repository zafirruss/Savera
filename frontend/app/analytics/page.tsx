"use client";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { StatCard } from "@/components/ui/StatCard";
import { AnalyticsSkeleton } from "@/components/ui/Skeleton";
import { NetworkError } from "@/components/ui/NetworkError";
import MonthlyChart from "@/components/charts/MonthlyChart";
import CategoryChart from "@/components/charts/CategoryChart";
import DailyChart from "@/components/charts/DailyChart";
import FinancialStatusBadge from "@/components/dashboard/FinancialStatusBadge";
import { useDashboardAnalytics, useMonthlyChart, useCategoryChart, useDailyChart, useSmartInsights } from "@/hooks/useAnalytics";
import { formatCurrency, CATEGORY_LABELS, getCurrentMonth } from "@/lib/utils";
import { CategoryIcon } from "@/components/ui/CategoryIcon";
import { BarChart3, TrendingDown, Calendar, ShoppingBag, Zap, Download, MoreHorizontal, PieChart, CalendarDays, FileText } from "lucide-react";
import { exportService } from "@/services/export.service";
import toast from "react-hot-toast";

export default function AnalyticsPage() {
  useEffect(() => { document.title = "Analitik Keuangan | SAVERA"; }, []);
  const { data: dashboard, loading, error, refetch } = useDashboardAnalytics();
  const { data: monthly }    = useMonthlyChart();
  const { data: categories } = useCategoryChart();
  const { data: daily }      = useDailyChart();
  const { data: insights }   = useSmartInsights();
  const { monthName, year }  = getCurrentMonth();

  const handleExport = async (format: "xlsx" | "csv") => {
    try {
      const res = await exportService.exportTransactions(format);
      const url = URL.createObjectURL(res.data);
      const a   = document.createElement("a");
      a.href = url; a.download = `savera_laporan.${format}`; a.click();
      URL.revokeObjectURL(url);
      toast.success(`Export ${format.toUpperCase()} berhasil!`);
    } catch { toast.error("Export gagal"); }
  };

  if (loading) return <DashboardLayout><AnalyticsSkeleton /></DashboardLayout>;
  if (error)   return <DashboardLayout><NetworkError message={error} onRetry={refetch} /></DashboardLayout>;

  return (
    <DashboardLayout>
      <div className="space-y-5 max-w-5xl animate-fade-in">

        {/* Header */}
        <div className="flex items-start justify-between flex-wrap gap-3">
          <div>
            <h1 className="text-xl font-bold text-[#111827] dark:text-slate-100">Laporan Keuangan</h1>
            <p className="text-sm text-[#9ca3af] dark:text-slate-500">Generated reports · {monthName} {year}</p>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => handleExport("xlsx")}
              className="flex items-center gap-1.5 text-xs font-semibold bg-[#6F93A1] text-white px-3 py-2 rounded-xl hover:bg-[#4A7B8C] transition-colors">
              <Download className="w-3.5 h-3.5" /> Download Xlsx
            </button>
            <button onClick={() => handleExport("csv")}
              className="flex items-center gap-1.5 text-xs font-semibold bg-white dark:bg-[#16202e] border border-[#e2ecf0] dark:border-[#2a3a4e] text-[#374151] dark:text-slate-300 px-3 py-2 rounded-xl hover:bg-[#f0f6f8] transition-colors">
              <Download className="w-3.5 h-3.5" /> Download Csv
            </button>
          </div>
        </div>

        {/* Summary stat cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard title="Total Pengeluaran"  value={formatCurrency(dashboard?.totalExpense || 0)}
            icon={TrendingDown} iconColor="text-[#FF1717]"  iconBg="bg-red-50"     delay={0}   />
          <StatCard title="Rata-rata Harian"   value={formatCurrency(dashboard?.avgDailyExpense || 0)}
            icon={Calendar}     iconColor="text-amber-500"  iconBg="bg-amber-50"   delay={0.1}
            subtitle={`${dashboard?.daysElapsed || 0} hari tercatat`} />
          <StatCard title="Kategori Terbesar"
            value={CATEGORY_LABELS[dashboard?.topCategory || ""] || (dashboard?.topCategory || "—")}
            icon={ShoppingBag}  iconColor="text-[#6F93A1]"  iconBg="bg-[#f0f6f8] dark:bg-[#1e2a3a]" delay={0.2} />
          <StatCard title="Penggunaan Budget"  value={`${dashboard?.budgetUsagePercent || 0}%`}
            icon={BarChart3}    iconColor="text-[#6F93A1]"  iconBg="bg-[#f0f6f8] dark:bg-[#1e2a3a]" delay={0.3}
            subtitle={`dari ${formatCurrency(dashboard?.monthlyBudget || 0)}`} />
        </div>

        {/* Financial Reports Table — matches mockup exactly */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}
          className="bg-white dark:bg-[#16202e] rounded-3xl border border-[#e2ecf0] dark:border-[#2a3a4e] shadow-card overflow-hidden">
          <div className="px-5 py-4 border-b border-[#f0f6f8]">
            <h3 className="font-bold text-[#111827] dark:text-slate-100">Laporan Pengeluaran</h3>
            <p className="text-xs text-[#9ca3af] dark:text-slate-500 mt-0.5">Generated reports</p>
          </div>
          <div className="overflow-x-auto">
            {categories.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 text-[#9ca3af] dark:text-slate-500">
                <div className="w-12 h-12 rounded-2xl bg-[#f0f6f8] dark:bg-[#1e2a3a] flex items-center justify-center mb-2">
                  <FileText className="w-6 h-6 text-[#9ca3af]" />
                </div>
                <p className="text-sm">Belum ada data pengeluaran untuk dilaporkan</p>
              </div>
            ) : (
              <table className="w-full">
                <thead>
                  <tr className="bg-[#f9fafb] dark:bg-[#1a2433]">
                    <th className="text-left text-xs font-semibold text-[#9ca3af] dark:text-slate-500 uppercase tracking-wide px-5 py-3">Kategori</th>
                    <th className="text-left text-xs font-semibold text-[#9ca3af] dark:text-slate-500 uppercase tracking-wide px-4 py-3">% dari Total</th>
                    <th className="text-left text-xs font-semibold text-[#9ca3af] dark:text-slate-500 uppercase tracking-wide px-4 py-3">Nominal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#f0f6f8] dark:divide-[#2a3a4e]">
                  {categories.slice(0, 6).map((cat, i) => {
                    const totalCatExpense = categories.reduce((s, c) => s + c.value, 0);
                    const pct = totalCatExpense > 0 ? Math.round((cat.value / totalCatExpense) * 100) : 0;
                    const isHigh = pct >= 30;
                    return (
                      <motion.tr key={cat.name} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.06 }}
                        className="hover:bg-[#f9fafb] dark:hover:bg-[#1a2433] transition-colors">
                        <td className="px-5 py-3.5 text-sm font-medium text-[#374151] dark:text-slate-300">
                          <span className="inline-flex items-center gap-1.5">
                            <CategoryIcon category={cat.name} size={14} />
                            <span>{CATEGORY_LABELS[cat.name] || cat.name}</span>
                          </span>
                        </td>
                        <td className="px-4 py-3.5 text-sm text-[#9ca3af] dark:text-slate-500">{pct}%</td>
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-semibold text-[#374151] dark:text-slate-300">{formatCurrency(cat.value)}</span>
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                              isHigh
                                ? "bg-red-50 text-[#FF1717] border border-red-100"
                                : "bg-emerald-50 text-emerald-700 border border-emerald-100"
                            }`}>{isHigh ? "Tinggi" : "Normal"}</span>
                          </div>
                        </td>
                      </motion.tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
          {/* Spending Analysis mini-chart area */}
          <div className="px-5 py-4 border-t border-[#f0f6f8]">
            <p className="text-xs font-semibold text-[#374151] dark:text-slate-300 mb-3">Tren Pengeluaran</p>
            <MonthlyChart data={monthly} />
          </div>
        </motion.div>

        {/* Status cards row */}
        {dashboard && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
              className="bg-white dark:bg-[#16202e] rounded-3xl border border-[#e2ecf0] dark:border-[#2a3a4e] p-5 shadow-card">
              <p className="text-xs text-[#9ca3af] dark:text-slate-500 mb-2">Status Keuangan</p>
              <FinancialStatusBadge status={dashboard.financialStatus} size="lg" />
              <p className="text-xs text-[#9ca3af] dark:text-slate-500 mt-3 leading-relaxed">
                {dashboard.financialStatus === "AMAN"    && "Keuanganmu dalam kondisi baik. Pertahankan!"}
                {dashboard.financialStatus === "WASPADA" && "Perhatikan pengeluaranmu agar tidak melebihi budget."}
                {dashboard.financialStatus === "KRITIS"  && "Kurangi pengeluaran segera. Saldo diperkirakan habis."}
              </p>
            </motion.div>
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}
              className="bg-white dark:bg-[#16202e] rounded-3xl border border-[#e2ecf0] dark:border-[#2a3a4e] p-5 shadow-card">
              <p className="text-xs text-[#9ca3af] dark:text-slate-500 mb-2">Perilaku Keuangan</p>
              <p className={`text-2xl font-bold ${
                dashboard.behaviorLabel === "HEMAT" ? "text-emerald-600"
                : dashboard.behaviorLabel === "BOROS" ? "text-[#FF1717]"
                : "text-[#6F93A1]"
              }`}>
                {dashboard.behaviorLabel === "HEMAT" ? "HEMAT"
                  : dashboard.behaviorLabel === "BOROS" ? "BOROS"
                  : "NORMAL"}
              </p>
              <p className="text-xs text-[#9ca3af] dark:text-slate-500 mt-3 leading-relaxed">
                {dashboard.behaviorLabel === "HEMAT"  && "Pengeluaranmu di bawah 70% budget. Luar biasa!"}
                {dashboard.behaviorLabel === "NORMAL" && "Pengeluaranmu masih dalam batas wajar."}
                {dashboard.behaviorLabel === "BOROS"  && "Pengeluaranmu melebihi budget yang ditetapkan."}
              </p>
            </motion.div>
          </div>
        )}

        {/* Category + Daily charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
            className="bg-white dark:bg-[#16202e] rounded-3xl border border-[#e2ecf0] dark:border-[#2a3a4e] p-5 shadow-card">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-[#111827] dark:text-slate-100">Distribusi Kategori</h3>
              <button className="w-7 h-7 rounded-xl bg-[#f0f6f8] dark:bg-[#1e2a3a] flex items-center justify-center text-[#9ca3af] dark:text-slate-500">
                <MoreHorizontal className="w-4 h-4" />
              </button>
            </div>
            {categories.length > 0 ? (
              <CategoryChart data={categories} />
            ) : (
              <div className="flex flex-col items-center justify-center h-44 text-[#9ca3af] dark:text-slate-500">
                <div className="w-12 h-12 rounded-2xl bg-[#f0f6f8] dark:bg-[#1e2a3a] flex items-center justify-center mb-2">
                  <PieChart className="w-6 h-6 text-[#9ca3af]" />
                </div>
                <p className="text-sm">Belum ada pengeluaran bulan ini</p>
              </div>
            )}
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.55 }}
            className="bg-white dark:bg-[#16202e] rounded-3xl border border-[#e2ecf0] dark:border-[#2a3a4e] p-5 shadow-card">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-[#111827] dark:text-slate-100">Pengeluaran Harian</h3>
              <button className="w-7 h-7 rounded-xl bg-[#f0f6f8] dark:bg-[#1e2a3a] flex items-center justify-center text-[#9ca3af] dark:text-slate-500">
                <MoreHorizontal className="w-4 h-4" />
              </button>
            </div>
            {daily.some(d => d.expense > 0) ? (
              <DailyChart data={daily} />
            ) : (
              <div className="flex flex-col items-center justify-center h-44 text-[#9ca3af] dark:text-slate-500">
                <div className="w-12 h-12 rounded-2xl bg-[#f0f6f8] dark:bg-[#1e2a3a] flex items-center justify-center mb-2">
                  <CalendarDays className="w-6 h-6 text-[#9ca3af]" />
                </div>
                <p className="text-sm">Belum ada pengeluaran bulan ini</p>
              </div>
            )}
          </motion.div>
        </div>

        {/* Smart Insights */}
        {insights && insights.totalExpense > 0 && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}
            className="bg-white dark:bg-[#16202e] rounded-3xl border border-[#e2ecf0] dark:border-[#2a3a4e] p-5 shadow-card">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-xl bg-amber-50 flex items-center justify-center">
                <Zap className="w-4 h-4 text-amber-500" />
              </div>
              <h3 className="font-bold text-[#111827] dark:text-slate-100">Insight Mendalam</h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {insights.topCategory && (
                <div className="p-4 rounded-2xl bg-[#f0f6f8] dark:bg-[#1e2a3a]">
                  <p className="text-[10px] text-[#9ca3af] dark:text-slate-500 uppercase tracking-wide mb-1">Kategori Terbesar</p>
                  <p className="font-bold text-[#374151] dark:text-slate-300 flex items-center gap-1.5">
                    <CategoryIcon category={insights.topCategory?.name ?? ""} size={14} />
                    <span>{CATEGORY_LABELS[insights.topCategory?.name ?? ""] || insights.topCategory?.name || "—"}</span>
                  </p>
                  <p className="text-xs text-[#9ca3af] dark:text-slate-500 mt-0.5">{formatCurrency(insights.topCategory?.amount ?? 0)} ({insights.topCategory?.percentage ?? 0}%)</p>
                </div>
              )}
              {insights.busiestDay && (
                <div className="p-4 rounded-2xl bg-[#f0f6f8] dark:bg-[#1e2a3a]">
                  <p className="text-[10px] text-[#9ca3af] dark:text-slate-500 uppercase tracking-wide mb-1">Hari Paling Boros</p>
                  <p className="font-bold text-[#374151] dark:text-slate-300">{new Date(insights.busiestDay.date).toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "short" })}</p>
                  <p className="text-xs text-[#9ca3af] dark:text-slate-500 mt-0.5">{formatCurrency(insights.busiestDay.amount)}</p>
                </div>
              )}
              {insights.topExpense && (
                <div className="p-4 rounded-2xl bg-[#f0f6f8] dark:bg-[#1e2a3a]">
                  <p className="text-[10px] text-[#9ca3af] dark:text-slate-500 uppercase tracking-wide mb-1">Pengeluaran Terbesar</p>
                  <p className="font-bold text-[#374151] dark:text-slate-300">{formatCurrency(insights.topExpense.amount)}</p>
                  <p className="text-xs text-[#9ca3af] dark:text-slate-500 mt-0.5">{CATEGORY_LABELS[insights.topExpense.category] || insights.topExpense.customCategory || "—"}</p>
                </div>
              )}
              <div className="p-4 rounded-2xl bg-[#f0f6f8] dark:bg-[#1e2a3a]">
                <p className="text-[10px] text-[#9ca3af] dark:text-slate-500 uppercase tracking-wide mb-1">Rata-rata Harian</p>
                <p className="font-bold text-[#374151] dark:text-slate-300">{formatCurrency(insights.avgDailyExpense || 0)}</p>
                <p className="text-xs text-[#9ca3af] dark:text-slate-500 mt-0.5">per hari bulan ini</p>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </DashboardLayout>
  );
}
