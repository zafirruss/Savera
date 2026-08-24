"use client";
import { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { budgetService } from "@/services/budget.service";
import { transactionService } from "@/services/transaction.service";
import { formatCurrency, CATEGORY_LABELS, getCurrentMonth } from "@/lib/utils";
import { CategoryIcon } from "@/components/ui/CategoryIcon";
import { Edit2, TrendingDown, Wallet, PieChart, Lightbulb } from "lucide-react";
import toast from "react-hot-toast";
import { useAuthStore } from "@/store/authStore";

const ALL_CATEGORIES = Object.keys(CATEGORY_LABELS).filter(c => c !== "LAINNYA");

export default function BudgetPage() {
  useEffect(() => { document.title = "Budget Kategori | SAVERA"; }, []);

  const [budgets, setBudgets]       = useState<any[]>([]);
  const [spendingMap, setSpendingMap] = useState<Record<string, number>>({});
  const [loading, setLoading]       = useState(true);
  const [modal, setModal]           = useState({ open: false, category: "", current: 0 });
  const [amount, setAmount]         = useState("");
  const [saving, setSaving]         = useState(false);
  const { month, year, monthName }  = getCurrentMonth();
  const isAuthenticated             = useAuthStore((s) => s.isAuthenticated);

  const loadData = useCallback(async () => {
    if (!isAuthenticated) { setLoading(false); return; }
    setLoading(true);
    try {
      const [budgetRes, txRes] = await Promise.all([
        budgetService.getAll({ month, year }),
        transactionService.getAll({ type: "EXPENSE", limit: 500 } as any),
      ]);
      setBudgets(budgetRes.data.data);
      const now = new Date();
      const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
      const monthEnd   = new Date(now.getFullYear(), now.getMonth() + 1, 0);
      const spending: Record<string, number> = {};
      (txRes.data.data.transactions || [])
        .filter((t: any) => { const d = new Date(t.transactionDate); return d >= monthStart && d <= monthEnd; })
        .forEach((t: any) => { const cat = t.category || "LAINNYA"; spending[cat] = (spending[cat] || 0) + parseFloat(t.amount); });
      setSpendingMap(spending);
    } catch { toast.error("Gagal memuat data budget"); }
    finally { setLoading(false); }
  }, [month, year, isAuthenticated]);

  useEffect(() => { loadData(); }, [loadData]);

  const getBudgetAmount = (cat: string) => parseFloat(String(budgets.find(b => b.category === cat)?.amount || 0));
  const totalBudget = budgets.reduce((s, b) => s + parseFloat(String(b.amount || 0)), 0);
  const totalSpent  = ALL_CATEGORIES.reduce((s, c) => s + (spendingMap[c] || 0), 0);
  const overallPct  = totalBudget > 0 ? Math.min(Math.round((totalSpent / totalBudget) * 100), 100) : 0;

  const openModal = (cat: string) => { setModal({ open: true, category: cat, current: getBudgetAmount(cat) }); setAmount(String(getBudgetAmount(cat) || "")); };

  const handleSave = async () => {
    if (!amount || parseFloat(amount) <= 0) { toast.error("Masukkan nominal budget"); return; }
    setSaving(true);
    try {
      await budgetService.upsert({ category: modal.category, amount: parseFloat(amount), month, year });
      toast.success("Budget berhasil disimpan!");
      setModal({ open: false, category: "", current: 0 });
      loadData();
    } catch { toast.error("Gagal menyimpan budget"); }
    finally { setSaving(false); }
  };

  return (
    <DashboardLayout>
      <div className="space-y-5 max-w-4xl animate-fade-in">
        <div>
          <h1 className="text-xl font-bold text-[#111827] dark:text-slate-100">Budget Kategori</h1>
          <p className="text-sm text-[#9ca3af] dark:text-slate-500">{monthName} {year} — Atur batas pengeluaran per kategori</p>
        </div>

        {/* Summary cards */}
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: "Total Budget", value: formatCurrency(totalBudget), icon: Wallet,      color: "text-[#6F93A1]", bg: "bg-[#f0f6f8] dark:bg-[#1e2a3a]" },
            { label: "Total Terpakai", value: formatCurrency(totalSpent),  icon: TrendingDown, color: "text-[#FF1717]", bg: "bg-red-50" },
            { label: "Penggunaan",    value: `${overallPct}%`,            icon: PieChart,     color: overallPct >= 90 ? "text-[#FF1717]" : overallPct >= 70 ? "text-amber-500" : "text-[#6F93A1]", bg: "bg-[#f0f6f8] dark:bg-[#1e2a3a]" },
          ].map((s, i) => (
            <motion.div key={s.label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
              className="bg-white dark:bg-[#16202e] rounded-3xl border border-[#e2ecf0] dark:border-[#2a3a4e] p-4 shadow-card">
              <div className={`w-9 h-9 rounded-2xl ${s.bg} flex items-center justify-center mb-3`}>
                <s.icon className={`w-5 h-5 ${s.color}`} />
              </div>
              <p className="text-xs text-[#9ca3af] dark:text-slate-500">{s.label}</p>
              <p className={`text-xl font-bold mt-0.5 ${s.label === "Penggunaan" ? s.color : "text-[#111827] dark:text-slate-100"}`}>{s.value}</p>
            </motion.div>
          ))}
        </div>

        {/* Budget list */}
        <div className="bg-white dark:bg-[#16202e] rounded-3xl border border-[#e2ecf0] dark:border-[#2a3a4e] shadow-card overflow-hidden">
          <div className="px-5 py-4 border-b border-[#f0f6f8] flex items-center justify-between">
            <h3 className="font-bold text-[#111827] dark:text-slate-100">Budget Per Kategori</h3>
            <p className="text-xs text-[#9ca3af] dark:text-slate-500">Klik edit untuk mengatur</p>
          </div>

          {loading ? (
            <div className="divide-y divide-[#f0f6f8] dark:divide-[#2a3a4e]">
              {Array.from({ length: 9 }).map((_, i) => (
                <div key={i} className="px-5 py-4 flex items-center gap-3">
                  <div className="w-8 h-8 rounded-2xl bg-[#f0f6f8] dark:bg-[#1e2a3a] animate-pulse" />
                  <div className="flex-1 space-y-2">
                    <div className="h-3 w-24 bg-[#f0f6f8] dark:bg-[#1e2a3a] rounded animate-pulse" />
                    <div className="h-2 w-full bg-[#f0f6f8] dark:bg-[#1e2a3a] rounded-full animate-pulse" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="divide-y divide-[#f9fafb] dark:divide-[#2a3a4e]">
              {ALL_CATEGORIES.map((cat, i) => {
                const budget = getBudgetAmount(cat);
                const spent  = spendingMap[cat] || 0;
                const pct    = budget > 0 ? Math.min(Math.round((spent / budget) * 100), 100) : 0;
                const over   = budget > 0 && spent > budget;
                const barColor = over ? "bg-gradient-to-r from-[#FF1717] to-[#cc0000]"
                  : pct >= 80 ? "bg-gradient-to-r from-amber-400 to-amber-500"
                  : "bg-gradient-to-r from-[#6F93A1] to-[#4A7B8C]";

                return (
                  <motion.div key={cat} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }}
                    className="px-5 py-4 hover:bg-[#f9fafb] transition-colors">
                    <div className="flex items-center gap-3 mb-2.5">
                      <CategoryIcon category={cat} size={18} />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="font-semibold text-sm text-[#374151] dark:text-slate-300">{CATEGORY_LABELS[cat]}</p>
                          {over && <span className="text-[10px] text-[#FF1717] font-bold bg-red-50 px-2 py-0.5 rounded-full">Melebihi!</span>}
                        </div>
                      </div>
                      <div className="flex items-center gap-3 flex-shrink-0">
                        <div className="text-right hidden sm:block">
                          <p className="text-xs text-[#9ca3af] dark:text-slate-500">{formatCurrency(spent)} / {budget > 0 ? formatCurrency(budget) : "—"}</p>
                          {budget > 0 && (
                            <p className={`text-[10px] font-semibold ${over ? "text-[#FF1717]" : pct >= 80 ? "text-amber-500" : "text-[#6F93A1]"}`}>
                              {pct}% terpakai
                            </p>
                          )}
                        </div>
                        <button onClick={() => openModal(cat)}
                          className="w-8 h-8 rounded-xl flex items-center justify-center bg-[#f0f6f8] dark:bg-[#1e2a3a] text-[#6F93A1] hover:bg-[#daeaf0] transition-colors">
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="h-2 bg-[#f0f6f8] dark:bg-[#1e2a3a] rounded-full overflow-hidden">
                      <motion.div initial={{ width: 0 }} animate={{ width: budget > 0 ? `${pct}%` : "0%" }}
                        transition={{ duration: 0.7, delay: i * 0.03 }}
                        className={`h-full rounded-full ${barColor}`} />
                    </div>

                    {budget === 0 && spent > 0 && (
                      <p className="text-[10px] text-[#9ca3af] dark:text-slate-500 mt-1">Dipakai {formatCurrency(spent)} — belum ada budget ditetapkan</p>
                    )}
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>

        {/* Tips */}
        <div className="bg-gradient-to-br from-[#f0f6f8] to-[#e8f4f7] rounded-3xl border border-[#daeaf0] p-5">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-7 h-7 rounded-xl bg-[#6F93A1]/10 flex items-center justify-center">
              <Lightbulb className="w-4 h-4 text-[#6F93A1]" />
            </div>
            <p className="font-semibold text-[#6F93A1] text-sm">Tips Budget</p>
          </div>
          <ul className="space-y-1.5 text-sm text-[#4A7B8C]">
            <li>• Aturan <strong>50/30/20</strong>: 50% kebutuhan, 30% keinginan, 20% tabungan</li>
            <li>• Budget yang tidak diset tidak akan memunculkan peringatan</li>
            <li>• Notifikasi otomatis muncul saat pengeluaran ≥ 85% budget harian</li>
          </ul>
        </div>
      </div>

      {/* Edit modal */}
      <Modal isOpen={modal.open} onClose={() => setModal({ open: false, category: "", current: 0 })}
        title={`Budget ${CATEGORY_LABELS[modal.category] || ""}`}>
        <div className="space-y-4">
          <div className="flex items-center gap-3 p-3 rounded-2xl bg-[#f0f6f8] dark:bg-[#1e2a3a]">
            <CategoryIcon category={modal.category} size={28} />
            <div>
              <p className="font-semibold text-[#374151] dark:text-slate-300">{CATEGORY_LABELS[modal.category]}</p>
              {modal.current > 0 && <p className="text-xs text-[#9ca3af] dark:text-slate-500">Budget saat ini: {formatCurrency(modal.current)}</p>}
            </div>
          </div>
          <div>
            <label className="text-xs font-semibold text-[#374151] dark:text-slate-300 block mb-1.5">Budget {monthName} {year} (Rp)</label>
            <input type="number" placeholder="0" value={amount} onChange={e => setAmount(e.target.value)} autoFocus
              className="w-full h-11 bg-[#f0f6f8] dark:bg-[#1e2a3a] border border-[#e2ecf0] dark:border-[#2a3a4e] rounded-2xl px-4 text-sm text-[#374151] dark:text-slate-300 outline-none focus:border-[#6F93A1] focus:ring-2 focus:ring-[#6F93A1]/20 transition-all" />
            {amount && parseFloat(amount) > 0 && (
              <p className="text-xs text-[#6F93A1] font-medium mt-1.5">{formatCurrency(parseFloat(amount))} per bulan</p>
            )}
          </div>
          <div className="flex gap-3">
            <Button variant="secondary" onClick={() => setModal({ open: false, category: "", current: 0 })} className="flex-1 rounded-2xl">Batal</Button>
            <Button onClick={handleSave} loading={saving} className="flex-1 rounded-2xl">Simpan Budget</Button>
          </div>
        </div>
      </Modal>
    </DashboardLayout>
  );
}
