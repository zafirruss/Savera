"use client";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { PageLoadingSkeleton } from "@/components/ui/Skeleton";
import { useSavingGoals } from "@/hooks/useSavingGoals";
import { savingGoalService } from "@/services/savingGoal.service";
import { formatCurrency } from "@/lib/utils";
import { PiggyBank, Plus, Target, TrendingUp, CheckCircle, Calendar, MoreHorizontal, PartyPopper, Trophy } from "lucide-react";
import toast from "react-hot-toast";

export default function SavingsPage() {
  useEffect(() => { document.title = "Target Tabungan | SAVERA"; }, []);

  const { goals, loading, refetch } = useSavingGoals();
  const [createModal, setCreateModal] = useState(false);
  const [addModal, setAddModal]       = useState<string | null>(null);
  const [deleteId, setDeleteId]       = useState<string | null>(null);
  const [addAmount, setAddAmount]     = useState("");
  const [form, setForm]  = useState({ name: "", targetAmount: "", deadline: "" });
  const [saving, setSaving]   = useState(false);
  const [deleting, setDeleting] = useState(false);

  const toNum = (v: any) => typeof v === "number" ? v : parseFloat(String(v)) || 0;

  const totalTarget    = goals.reduce((s, g) => s + toNum(g.targetAmount), 0);
  const totalSaved     = goals.reduce((s, g) => s + toNum(g.currentAmount), 0);
  const completedCount = goals.filter(g => g.isCompleted).length;
  const overallPct     = totalTarget > 0 ? Math.min((totalSaved / totalTarget) * 100, 100) : 0;

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) { toast.error("Nama target wajib diisi"); return; }
    if (!form.targetAmount || parseFloat(form.targetAmount) <= 0) { toast.error("Nominal target harus lebih dari 0"); return; }
    setSaving(true);
    try {
      await savingGoalService.create(form);
      toast.success("Target tabungan berhasil dibuat! 🎯");
      setCreateModal(false);
      setForm({ name: "", targetAmount: "", deadline: "" });
      refetch();
    } catch (err: any) { toast.error(err.response?.data?.message || "Gagal membuat target"); }
    finally { setSaving(false); }
  };

  const handleAddFunds = async () => {
    if (!addModal || !addAmount) { toast.error("Masukkan nominal dana"); return; }
    const goal    = goals.find(g => g.id === addModal);
    if (!goal) return;
    const parsed  = parseFloat(addAmount);
    if (isNaN(parsed) || parsed <= 0) { toast.error("Masukkan nominal yang valid"); return; }
    const remaining = toNum(goal.targetAmount) - toNum(goal.currentAmount);
    if (parsed > remaining) { toast.error(`Maksimal ${formatCurrency(remaining)} lagi untuk mencapai target`); return; }
    setSaving(true);
    try {
      await savingGoalService.update(addModal, { currentAmount: toNum(goal.currentAmount) + parsed });
      toast.success(toNum(goal.currentAmount) + parsed >= toNum(goal.targetAmount) ? "Selamat! Target tercapai! 🎉" : "Dana berhasil ditambahkan!");
      setAddModal(null); setAddAmount(""); refetch();
    } catch (err: any) { toast.error(err.response?.data?.message || "Gagal menambah dana"); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    setDeleting(true);
    try { await savingGoalService.delete(deleteId); toast.success("Target dihapus"); refetch(); }
    catch { toast.error("Gagal menghapus"); }
    finally { setDeleting(false); setDeleteId(null); }
  };

  const selectedGoal = goals.find(g => g.id === addModal);
  const addMax = selectedGoal ? toNum(selectedGoal.targetAmount) - toNum(selectedGoal.currentAmount) : 0;

  if (loading) return <DashboardLayout><PageLoadingSkeleton /></DashboardLayout>;

  // Mockup-style circular progress items
  const circularGoals = [
    { label: "Progresos Goals",  pct: 100, color: "#6F93A1",  icon: "🎉", date: "Add 17S 2024" },
    { label: "Achieved",         pct: 75,  color: "#10B981",  icon: "🏆", date: "June16 2023" },
    { label: "Deadline",         pct: 70,  color: "#FF1717",  icon: "📅", date: "Oct 12, 2021" },
    { label: "Achieved Goals",   pct: 100, color: "#6F93A1",  icon: "✅", date: "Achieved" },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-5 max-w-4xl animate-fade-in">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-xl font-bold text-[#111827] dark:text-slate-100">Savings Goal Screen</h1>
            <p className="text-sm text-[#9ca3af] dark:text-slate-500">{goals.length} target aktif · {completedCount} tercapai</p>
          </div>
          <Button onClick={() => setCreateModal(true)} className="flex items-center gap-2 rounded-2xl">
            <Plus className="w-4 h-4" /> Tambah Target
          </Button>
        </div>

        {/* Overview card — matches mockup "Dashboard" section */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
          className="bg-white dark:bg-[#16202e] rounded-3xl border border-[#e2ecf0] dark:border-[#2a3a4e] p-5 shadow-card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-[#111827] dark:text-slate-100">Dashboard</h3>
            <button className="text-xs text-[#6F93A1] font-semibold border border-[#daeaf0] bg-[#f0f6f8] dark:bg-[#1e2a3a] px-3 py-1 rounded-full hover:bg-[#daeaf0] transition-colors">
              ↗ Dashboard
            </button>
          </div>

          {/* 4 circular progress cards — matches mockup exactly */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {goals.length === 0
              ? circularGoals.map((cg, i) => (
                <div key={cg.label} className="flex flex-col items-center gap-2">
                  <div className="relative w-16 h-16">
                    <svg className="w-full h-full -rotate-90" viewBox="0 0 64 64">
                      <circle cx="32" cy="32" r="26" fill="none" stroke="#f0f6f8" strokeWidth="6" />
                      <circle cx="32" cy="32" r="26" fill="none" stroke={cg.color} strokeWidth="6"
                        strokeLinecap="round"
                        strokeDasharray={`${2 * Math.PI * 26}`}
                        strokeDashoffset={`${2 * Math.PI * 26 * (1 - cg.pct / 100)}`} />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className="text-xs font-bold text-[#374151] dark:text-slate-300">{cg.pct}%</span>
                      <span className="text-[10px]">{cg.icon}</span>
                    </div>
                  </div>
                  <p className="text-[10px] font-semibold text-[#374151] dark:text-slate-300 text-center leading-tight">{cg.label}</p>
                  <p className="text-[9px] text-[#9ca3af] dark:text-slate-500 text-center">{cg.date}</p>
                </div>
              ))
              : goals.slice(0, 4).map((goal, i) => {
                const pct = toNum(goal.targetAmount) > 0 ? Math.min((toNum(goal.currentAmount) / toNum(goal.targetAmount)) * 100, 100) : 0;
                const color = goal.isCompleted ? "#10B981" : pct >= 80 ? "#FF1717" : "#6F93A1";
                return (
                  <div key={goal.id} className="flex flex-col items-center gap-2">
                    <div className="relative w-16 h-16">
                      <svg className="w-full h-full -rotate-90" viewBox="0 0 64 64">
                        <circle cx="32" cy="32" r="26" fill="none" stroke="#f0f6f8" strokeWidth="6" />
                        <motion.circle cx="32" cy="32" r="26" fill="none" stroke={color} strokeWidth="6"
                          strokeLinecap="round"
                          strokeDasharray={`${2 * Math.PI * 26}`}
                          initial={{ strokeDashoffset: `${2 * Math.PI * 26}` }}
                          animate={{ strokeDashoffset: `${2 * Math.PI * 26 * (1 - pct / 100)}` }}
                          transition={{ duration: 1, delay: i * 0.15, ease: "easeOut" }}
                        />
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className="text-xs font-bold" style={{ color }}>{pct.toFixed(0)}%</span>
                        {goal.isCompleted
                          ? <CheckCircle className="w-3 h-3" style={{ color: "#10B981" }} />
                          : <Target className="w-3 h-3" style={{ color }} />
                        }
                      </div>
                    </div>
                    <p className="text-[10px] font-semibold text-[#374151] dark:text-slate-300 text-center leading-tight">{goal.name}</p>
                    {goal.deadline && (
                      <p className="text-[9px] text-[#9ca3af] dark:text-slate-500 text-center">
                        {new Date(goal.deadline).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}
                      </p>
                    )}
                  </div>
                );
              })
            }
          </div>

          {/* Summary totals */}
          <div className="mt-5 pt-4 border-t border-[#f0f6f8] grid grid-cols-3 gap-4">
            <div className="text-center">
              <p className="text-xs text-[#9ca3af] dark:text-slate-500 mb-0.5">Total Target</p>
              <p className="text-sm font-bold text-[#374151] dark:text-slate-300">{formatCurrency(totalTarget)}</p>
            </div>
            <div className="text-center">
              <p className="text-xs text-[#9ca3af] dark:text-slate-500 mb-0.5">Terkumpul</p>
              <p className="text-sm font-bold text-emerald-600">{formatCurrency(totalSaved)}</p>
            </div>
            <div className="text-center">
              <p className="text-xs text-[#9ca3af] dark:text-slate-500 mb-0.5">Tercapai</p>
              <p className="text-sm font-bold text-[#6F93A1]">{completedCount} goal</p>
            </div>
          </div>
        </motion.div>

        {/* Goals list */}
        {goals.length === 0 ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="text-center py-16 bg-white dark:bg-[#16202e] rounded-3xl border border-[#e2ecf0] dark:border-[#2a3a4e] shadow-card">
            <PiggyBank className="w-14 h-14 mx-auto mb-4 text-[#9ca3af] dark:text-slate-500 opacity-40" />
            <h3 className="text-base font-bold text-[#374151] dark:text-slate-300 mb-2">Belum ada target tabungan</h3>
            <p className="text-sm text-[#9ca3af] dark:text-slate-500 mb-5">Mulai tabung untuk mewujudkan impianmu!</p>
            <Button onClick={() => setCreateModal(true)} className="flex items-center gap-2 mx-auto rounded-2xl">
              <Plus className="w-4 h-4" /> Buat Target Pertama
            </Button>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {goals.map((goal, i) => {
              const target    = toNum(goal.targetAmount);
              const current   = toNum(goal.currentAmount);
              const pct       = target > 0 ? Math.min((current / target) * 100, 100) : 0;
              const remaining = Math.max(target - current, 0);
              const daysLeft  = goal.deadline ? Math.ceil((new Date(goal.deadline).getTime() - Date.now()) / 86400000) : null;
              const barColor  = goal.isCompleted ? "bg-gradient-to-r from-emerald-400 to-emerald-500"
                : pct >= 80 ? "bg-gradient-to-r from-[#FF1717] to-[#cc0000]"
                : "bg-gradient-to-r from-[#6F93A1] to-[#4A7B8C]";

              return (
                <motion.div key={goal.id} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}
                  className="bg-white dark:bg-[#16202e] rounded-3xl border border-[#e2ecf0] dark:border-[#2a3a4e] p-5 shadow-card group relative">
                  {/* Action buttons on hover */}
                  <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity flex gap-1.5">
                    {!goal.isCompleted && (
                      <button onClick={() => { setAddModal(goal.id); setAddAmount(""); }}
                        className="text-[10px] font-semibold bg-[#6F93A1] text-white px-2.5 py-1 rounded-xl hover:bg-[#4A7B8C] transition-colors shadow-sm">
                        + Dana
                      </button>
                    )}
                    <button onClick={() => setDeleteId(goal.id)}
                      className="text-[10px] font-semibold bg-red-50 text-[#FF1717] px-2.5 py-1 rounded-xl hover:bg-red-100 transition-colors">
                      Hapus
                    </button>
                  </div>

                  <div className="flex items-start gap-3 mb-4">
                    <div className={`w-10 h-10 rounded-2xl flex items-center justify-center flex-shrink-0 ${goal.isCompleted ? "bg-emerald-50" : "bg-[#f0f6f8] dark:bg-[#1e2a3a]"}`}>
                      {goal.isCompleted ? <CheckCircle className="w-5 h-5 text-emerald-600" /> : <Target className="w-5 h-5 text-[#6F93A1]" />}
                    </div>
                    <div className="flex-1 min-w-0 pr-16">
                      <p className="font-bold text-[#111827] dark:text-slate-100 text-sm leading-tight">{goal.name}</p>
                      {goal.isCompleted && <span className="text-[10px] text-emerald-600 font-semibold">✓ Tercapai!</span>}
                    </div>
                    <span className={`text-sm font-bold flex-shrink-0 ${goal.isCompleted ? "text-emerald-600" : "text-[#6F93A1]"}`}>{pct.toFixed(0)}%</span>
                  </div>

                  <div className="space-y-1.5 mb-3">
                    <div className="h-2 bg-[#f0f6f8] dark:bg-[#1e2a3a] rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={{ duration: 0.8, delay: i * 0.06 + 0.2, ease: "easeOut" }}
                        className={`h-full rounded-full ${barColor}`}
                      />
                    </div>
                    <div className="flex justify-between text-[10px] text-[#9ca3af] dark:text-slate-500">
                      <span>{formatCurrency(current)}</span>
                      <span>{formatCurrency(target)}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs text-[#9ca3af] dark:text-slate-500">
                    <span>Sisa: <span className="font-semibold text-[#374151] dark:text-slate-300">{formatCurrency(remaining)}</span></span>
                    {daysLeft !== null && (
                      <span className={`flex items-center gap-1 ${daysLeft < 30 && daysLeft >= 0 ? "text-amber-500" : daysLeft < 0 ? "text-[#FF1717]" : ""}`}>
                        <Calendar className="w-3 h-3" />
                        {daysLeft > 0 ? `${daysLeft} hari lagi` : daysLeft === 0 ? "Hari ini!" : "Terlambat!"}
                      </span>
                    )}
                  </div>
                </motion.div>
              );
            })}

            {/* Add new card */}
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: goals.length * 0.06 }}
              onClick={() => setCreateModal(true)}
              className="border-2 border-dashed border-[#daeaf0] rounded-3xl p-5 flex flex-col items-center justify-center cursor-pointer hover:border-[#6F93A1] hover:bg-[#f0f6f8] transition-all min-h-[160px]">
              <div className="w-10 h-10 rounded-2xl bg-[#f0f6f8] dark:bg-[#1e2a3a] flex items-center justify-center mb-2">
                <Plus className="w-5 h-5 text-[#6F93A1]" />
              </div>
              <p className="text-sm font-semibold text-[#9ca3af] dark:text-slate-500">Tambah Target Baru</p>
            </motion.div>
          </div>
        )}
      </div>

      {/* Create modal */}
      <Modal isOpen={createModal} onClose={() => setCreateModal(false)} title="Buat Target Tabungan">
        <form onSubmit={handleCreate} className="space-y-4">
          <Input label="Nama Target" placeholder="Contoh: Beli laptop, liburan, dll."
            value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} required />
          <div>
            <Input label="Nominal Target (Rp)" type="number" placeholder="5000000" min="1000"
              value={form.targetAmount} onChange={e => setForm(p => ({ ...p, targetAmount: e.target.value }))} required />
            {form.targetAmount && parseFloat(form.targetAmount) > 0 && (
              <p className="text-xs text-[#6F93A1] font-medium mt-1.5">{formatCurrency(parseFloat(form.targetAmount))}</p>
            )}
          </div>
          <Input label="Deadline (opsional)" type="date" value={form.deadline}
            onChange={e => setForm(p => ({ ...p, deadline: e.target.value }))}
            min={new Date().toISOString().split("T")[0]} />
          <div className="flex gap-3">
            <Button type="button" variant="secondary" onClick={() => setCreateModal(false)} className="flex-1 rounded-2xl">Batal</Button>
            <Button type="submit" loading={saving} className="flex-1 rounded-2xl flex items-center gap-2"><Target className="w-4 h-4" />Buat Target</Button>
          </div>
        </form>
      </Modal>

      {/* Add funds modal */}
      <Modal isOpen={!!addModal} onClose={() => setAddModal(null)} title="Tambah Dana Tabungan">
        <div className="space-y-4">
          {selectedGoal && (
            <div className="p-3 rounded-2xl bg-[#f0f6f8] dark:bg-[#1e2a3a] text-sm">
              <p className="font-semibold text-[#374151] dark:text-slate-300">{selectedGoal.name}</p>
              <p className="text-[#9ca3af] dark:text-slate-500 text-xs mt-0.5">Sisa: <span className="font-semibold text-[#374151] dark:text-slate-300">{formatCurrency(addMax)}</span></p>
            </div>
          )}
          <div>
            <Input label={`Jumlah Dana (Rp) — Maks: ${formatCurrency(addMax)}`} type="number"
              placeholder="100000" min="1000" max={String(addMax)}
              value={addAmount} onChange={e => setAddAmount(e.target.value)} />
            {addAmount && parseFloat(addAmount) > 0 && (
              <p className="text-xs text-emerald-600 font-medium mt-1.5">{formatCurrency(parseFloat(addAmount))}</p>
            )}
          </div>
          <div className="flex gap-3">
            <Button variant="secondary" onClick={() => setAddModal(null)} className="flex-1 rounded-2xl">Batal</Button>
            <Button onClick={handleAddFunds} loading={saving}
              className="flex-1 rounded-2xl bg-emerald-500 hover:bg-emerald-600">Tambahkan Dana</Button>
          </div>
        </div>
      </Modal>

      {/* Confirm delete */}
      <ConfirmDialog isOpen={!!deleteId} title="Hapus Target Tabungan?"
        message="Target ini akan dihapus permanen beserta data progresnya. Tindakan ini tidak dapat dibatalkan."
        confirmLabel="Ya, Hapus" onConfirm={handleDelete} onCancel={() => setDeleteId(null)} loading={deleting} />
    </DashboardLayout>
  );
}
