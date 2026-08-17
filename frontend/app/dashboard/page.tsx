"use client";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { FullCurrencyCounter } from "@/components/ui/AnimatedCounter";
import EmptyState from "@/components/ui/EmptyState";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { StatCard } from "@/components/ui/StatCard";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { DashboardSkeleton } from "@/components/ui/Skeleton";
import InsightCard from "@/components/dashboard/InsightCard";
import FinancialStatusBadge from "@/components/dashboard/FinancialStatusBadge";
import BudgetProgress from "@/components/dashboard/BudgetProgress";
import SavingGoalCard from "@/components/dashboard/SavingGoalCard";
import TransactionForm from "@/components/forms/TransactionForm";
import MonthlyChart from "@/components/charts/MonthlyChart";
import CategoryChart from "@/components/charts/CategoryChart";
import { useDashboardAnalytics, useMonthlyChart, useCategoryChart } from "@/hooks/useAnalytics";
import { useSavingGoals } from "@/hooks/useSavingGoals";
import { useAuthStore } from "@/store/authStore";
import { useTranslation } from "@/lib/i18n";
import { formatCurrency, getGreeting, getCurrentMonth } from "@/lib/utils";
import { TrendingUp, TrendingDown, ArrowUpCircle, ArrowDownCircle, MoreHorizontal, AlertTriangle, BarChart2, CreditCard, Lightbulb } from "lucide-react";

export default function DashboardPage() {
  const { t } = useTranslation();
  useEffect(() => { document.title = `${t.dashboard.title} | SAVERA`; }, [t]);

  const { user } = useAuthStore();
  const { data, loading, refetch } = useDashboardAnalytics();
  const { data: monthlyData }  = useMonthlyChart();
  const { data: categoryData } = useCategoryChart();
  const { goals } = useSavingGoals();
  const [txModal, setTxModal] = useState<"INCOME" | "EXPENSE" | null>(null);
  const { monthName, year } = getCurrentMonth();

  if (loading) return <DashboardLayout><DashboardSkeleton /></DashboardLayout>;

  const isKritis = data?.financialStatus === "KRITIS";

  return (
    <DashboardLayout>
      <div className="space-y-5 max-w-6xl mx-auto">

        {/* ── Overspending Alert ── */}
        {isKritis && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
            className="bg-gradient-to-r from-[#FF1717] to-[#cc0000] rounded-3xl p-4 text-white flex items-center justify-between shadow-lg">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-2xl bg-white/20 flex items-center justify-center">
                <AlertTriangle className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="font-bold text-sm">{t.dashboard.overspendingAlert}</p>
                <p className="text-xs text-white/80">{t.dashboard.overspendingDesc}</p>
              </div>
            </div>
            <span className="text-xs font-bold bg-white/20 px-3 py-1.5 rounded-full">{t.dashboard.warning}</span>
          </motion.div>
        )}

        {/* ── Header ── */}
        <div className="flex items-start justify-between flex-wrap gap-3">
          <div>
            <p className="text-sm text-[#9ca3af] dark:text-slate-500">{getGreeting()}, {user?.name?.split(" ")[0]}</p>
            <h1 className="text-xl font-bold text-[#111827] dark:text-slate-100">{t.dashboard.title}</h1>
            <p className="text-xs text-[#9ca3af] dark:text-slate-500">{t.dashboard.subtitle}</p>
          </div>
          <div className="flex items-center gap-2">
            {data && <FinancialStatusBadge status={data.financialStatus} />}
            <Link href="/upgrade" className="text-xs font-semibold text-[#6F93A1] border border-[#daeaf0] bg-[#f0f6f8] dark:bg-[#1e2a3a] px-3 py-1.5 rounded-full hover:bg-[#daeaf0] transition-colors">
              {t.common.upgrade}
            </Link>
          </div>
        </div>

        {/* ── 3 Main stat cards ── */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* Balance — teal gradient card */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0, type: "spring", stiffness: 260, damping: 24 }}
            className="bg-gradient-to-br from-[#6F93A1] to-[#4A7B8C] rounded-3xl p-5 text-white shadow-[0_8px_32px_rgba(111,147,161,0.35)] sm:col-span-1 relative overflow-hidden card-lift">
            {/* decorative orbs */}
            <div className="absolute -top-6 -right-6 w-28 h-28 bg-white/10 rounded-full pointer-events-none" />
            <div className="absolute -bottom-8 -left-4 w-24 h-24 bg-white/06 rounded-full pointer-events-none" />
            <p className="text-xs text-white/70 font-medium mb-1 relative">{t.dashboard.balance}</p>
            <FullCurrencyCounter value={data?.balance || 0} className="text-3xl font-bold mb-1 relative tracking-tight block" />
            <p className="text-xs text-white/60 relative">{t.dashboard.updatedToday}</p>
            <div className="mt-4 grid grid-cols-2 gap-3 relative">
              <div className="bg-white/10 rounded-2xl p-2.5">
                <p className="text-xs text-white/70">{t.dashboard.income}</p>
                <FullCurrencyCounter value={data?.totalIncome || 0} className="text-sm font-bold block" />
              </div>
              <div className="bg-white/10 rounded-2xl p-2.5">
                <p className="text-xs text-white/70">{t.dashboard.expense}</p>
                <FullCurrencyCounter value={data?.totalExpense || 0} className="text-sm font-bold block" />
              </div>
            </div>
          </motion.div>

          {/* Monthly Income */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1, type: "spring", stiffness: 260, damping: 24 }}
            className="bg-white dark:bg-[#16202e] rounded-3xl border border-[#e2ecf0] dark:border-[#2a3a4e] p-5 shadow-card card-lift">
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs font-semibold text-[#9ca3af] dark:text-slate-500 uppercase tracking-wide">{t.dashboard.monthlyIncome}</p>
              <div className="w-8 h-8 rounded-xl bg-[#f0f6f8] dark:bg-[#1e2a3a] flex items-center justify-center">
                <TrendingUp className="w-4 h-4 text-[#6F93A1]" />
              </div>
            </div>
            <FullCurrencyCounter value={data?.totalIncome || 0} className="text-2xl font-bold text-[#6F93A1] mb-0.5 block" />
            <p className="text-xs text-[#9ca3af] dark:text-slate-500">{t.dashboard.dailyAvg}</p>
            <p className="text-sm font-semibold text-[#374151] dark:text-slate-300">{formatCurrency(data?.avgDailyIncome || 0)}</p>
          </motion.div>

          {/* Monthly Expense */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15, type: "spring", stiffness: 260, damping: 24 }}
            className="bg-white dark:bg-[#16202e] rounded-3xl border border-[#e2ecf0] dark:border-[#2a3a4e] p-5 shadow-card card-lift">
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs font-semibold text-[#9ca3af] dark:text-slate-500 uppercase tracking-wide">{t.dashboard.monthlyExpense}</p>
              <div className="w-8 h-8 rounded-xl bg-red-50 flex items-center justify-center">
                <TrendingDown className="w-4 h-4 text-[#FF1717]" />
              </div>
            </div>
            <FullCurrencyCounter value={data?.totalExpense || 0} className="text-2xl font-bold text-[#FF1717] mb-0.5 block" />
            <p className="text-xs text-[#9ca3af] dark:text-slate-500">{t.dashboard.endOfMonthPrediction}</p>
            <p className={`text-sm font-semibold ${(data?.predictedEndBalance || 0) < 0 ? "text-[#FF1717]" : "text-emerald-600"}`}>
              {(data?.predictedEndBalance || 0) >= 0 ? "+" : ""}{formatCurrency(data?.predictedEndBalance || 0)}
            </p>
          </motion.div>
        </div>

        {/* ── Quick actions ── */}
        <div className="flex gap-2 flex-wrap">
          <Button onClick={() => setTxModal("INCOME")} className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-600 flex-1 sm:flex-none rounded-2xl">
            <ArrowUpCircle className="w-4 h-4" /> {t.dashboard.addIncome}
          </Button>
          <Button onClick={() => setTxModal("EXPENSE")} variant="danger" className="flex items-center gap-2 flex-1 sm:flex-none rounded-2xl">
            <ArrowDownCircle className="w-4 h-4" /> {t.dashboard.addExpense}
          </Button>
        </div>

        {/* ── Budget Progress ── */}
        {data && (data.monthlyBudget > 0 || data.dailyBudget > 0) && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, type: "spring", stiffness: 260, damping: 24 }}
            className="bg-white dark:bg-[#16202e] rounded-3xl border border-[#e2ecf0] dark:border-[#2a3a4e] p-5 shadow-card card-lift">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-[#111827] dark:text-slate-100">Budget Usage</h3>
              <button className="w-7 h-7 rounded-xl bg-[#f0f6f8] dark:bg-[#1e2a3a] flex items-center justify-center text-[#9ca3af] dark:text-slate-500 hover:bg-[#daeaf0] transition-colors">
                <MoreHorizontal className="w-4 h-4" />
              </button>
            </div>
            {data.monthlyBudget > 0 && (
              <BudgetProgress label={`Budget Bulanan (${monthName} ${year})`}
                spent={data.totalExpense} budget={data.monthlyBudget} />
            )}
            {data.dailyBudget > 0 && (
              <BudgetProgress label="Rata-rata vs Budget Harian"
                spent={data.avgDailyExpense} budget={data.dailyBudget} />
            )}
          </motion.div>
        )}

        {/* ── Insights ── */}
        {data?.insights && data.insights.length > 0 && <InsightCard insights={data.insights} />}

        {/* ── Spending Breakdown + Recent Transactions ── */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Spending chart */}
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25, type: "spring", stiffness: 260, damping: 24 }}
            className="bg-white dark:bg-[#16202e] rounded-3xl border border-[#e2ecf0] dark:border-[#2a3a4e] p-5 shadow-card card-lift">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-[#111827] dark:text-slate-100">Kategori Pengeluaran</h3>
              <button className="w-7 h-7 rounded-xl bg-[#f0f6f8] dark:bg-[#1e2a3a] flex items-center justify-center text-[#9ca3af] dark:text-slate-500">
                <MoreHorizontal className="w-4 h-4" />
              </button>
            </div>
            {categoryData.length > 0 ? (
              <CategoryChart data={categoryData} />
            ) : (
              <EmptyState
                icon={<BarChart2 className="w-7 h-7 text-[#6F93A1]" />}
                title="Belum ada pengeluaran"
                description="Catat pengeluaran pertamamu untuk melihat grafik kategori."
                action={
                  <button onClick={() => setTxModal("EXPENSE")}
                    className="px-4 py-2 bg-[#6F93A1] hover:bg-[#4A7B8C] text-white text-xs font-semibold rounded-xl transition-all">
                    + Catat Sekarang
                  </button>
                }
              />
            )}
          </motion.div>

          {/* Recent transactions */}
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.30, type: "spring", stiffness: 260, damping: 24 }}
            className="bg-white dark:bg-[#16202e] rounded-3xl border border-[#e2ecf0] dark:border-[#2a3a4e] shadow-card overflow-hidden card-lift">
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#f0f6f8] dark:border-[#2a3a4e]">
              <h3 className="font-bold text-[#111827] dark:text-slate-100">Transaksi Terbaru</h3>
              <Link href="/transactions" className="text-xs text-[#6F93A1] font-semibold hover:text-[#4A7B8C] transition-colors">Lihat Semua</Link>
            </div>
            <EmptyState
              icon={<CreditCard className="w-7 h-7 text-[#6F93A1]" />}
              title="Belum ada transaksi"
              description="Mulai catat pemasukan atau pengeluaran harianmu."
              action={
                <button onClick={() => setTxModal("INCOME")}
                  className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-semibold rounded-xl transition-all">
                  + Tambah Pemasukan
                </button>
              }
              secondaryAction={
                <button onClick={() => setTxModal("EXPENSE")}
                  className="px-4 py-2 bg-white dark:bg-[#1e2a3a] border border-[#e2ecf0] dark:border-[#2a3a4e] text-[#374151] dark:text-slate-300 text-xs font-semibold rounded-xl transition-all hover:border-[#6F93A1]">
                  + Tambah Pengeluaran
                </button>
              }
            />
          </motion.div>
        </div>

        {/* ── Monthly chart ── */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35, type: "spring", stiffness: 260, damping: 24 }}
          className="bg-white dark:bg-[#16202e] rounded-3xl border border-[#e2ecf0] dark:border-[#2a3a4e] p-5 shadow-card card-lift">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-[#111827] dark:text-slate-100">Tren Bulanan</h3>
            <button className="w-7 h-7 rounded-xl bg-[#f0f6f8] dark:bg-[#1e2a3a] flex items-center justify-center text-[#9ca3af] dark:text-slate-500">
              <MoreHorizontal className="w-4 h-4" />
            </button>
          </div>
          <MonthlyChart data={monthlyData} />
        </motion.div>

        {/* ── Saving Goals preview ── */}
        {goals.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.55 }}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-[#111827] dark:text-slate-100">Target Tabungan</h3>
              <Link href="/savings"><Button variant="outline" size="sm" className="rounded-xl">Lihat Semua</Button></Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {goals.slice(0, 2).map((goal, i) => <SavingGoalCard key={goal.id} goal={goal} delay={0.1 * i} />)}
            </div>
          </motion.div>
        )}

        {/* Empty state */}
        {!loading && data && data.totalIncome === 0 && data.totalExpense === 0 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }}
            className="rounded-3xl border-2 border-dashed border-[#daeaf0] dark:border-[#2a3a4e] overflow-hidden">
            <EmptyState
              icon={<Lightbulb className="w-8 h-8 text-[#6F93A1]" />}
              title="Mulai Catat Keuanganmu! 🎉"
              description="Catat pemasukan dan pengeluaran pertamamu untuk melihat analitik keuangan yang cerdas dan personal."
              action={
                <button onClick={() => setTxModal("INCOME")}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white text-sm font-semibold rounded-2xl transition-all shadow-sm">
                  <ArrowUpCircle className="w-4 h-4" /> Catat Pemasukan
                </button>
              }
              secondaryAction={
                <button onClick={() => setTxModal("EXPENSE")}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-[#FF1717] hover:bg-[#cc0000] text-white text-sm font-semibold rounded-2xl transition-all shadow-sm">
                  <ArrowDownCircle className="w-4 h-4" /> Catat Pengeluaran
                </button>
              }
            />
          </motion.div>
        )}
      </div>

      <Modal isOpen={!!txModal} onClose={() => setTxModal(null)}
        title={txModal === "INCOME" ? "Tambah Pemasukan" : "Tambah Pengeluaran"}>
        {txModal && (
          <TransactionForm type={txModal}
            onSuccess={() => { setTxModal(null); refetch(); }}
            onCancel={() => setTxModal(null)} />
        )}
      </Modal>
    </DashboardLayout>
  );
}
