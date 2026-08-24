"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ChevronLeft, CheckCircle, Wallet, Target, Calendar, TrendingUp, BarChart2, DollarSign } from "lucide-react";
import { walletService } from "@/services/wallet.service";
import { useAuthStore } from "@/store/authStore";
import { formatCurrency } from "@/lib/utils";
import toast from "react-hot-toast";

const inputClass = "w-full h-10 bg-[#f0f6f8] border border-[#e2ecf0] rounded-xl px-3.5 text-sm text-[#374151] placeholder:text-[#9ca3af] outline-none focus:border-[#6F93A1] focus:ring-2 focus:ring-[#6F93A1]/20 transition-all";
const labelClass = "block text-xs font-semibold text-[#374151] mb-1.5";

const steps = [
  { num: 1, title: "Saldo & Uang Saku", icon: Wallet },
  { num: 2, title: "Atur Budget",        icon: TrendingUp },
  { num: 3, title: "Target Tabungan",    icon: Target },
];

export default function OnboardingPage() {
  const router = useRouter();
  const { user, updateUser } = useAuthStore();
  const [step, setStep]       = useState(1);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    balance: "", dailyBudget: "", monthlyBudget: "", monthlyAllowance: "",
    savingGoalName: "", savingGoalAmount: "", savingGoalDeadline: "",
  });
  const update = (f: string, v: string) => setForm(p => ({ ...p, [f]: v }));

  const handleFinish = async () => {
    setLoading(true);
    try {
      await walletService.completeOnboarding(form);
      updateUser({ isOnboarded: true });
      toast.success("Pengaturan selesai! Selamat datang di SAVERA 🎉");
      router.push("/dashboard");
    } catch (err: any) { toast.error(err.response?.data?.message || "Gagal menyimpan pengaturan"); }
    finally { setLoading(false); }
  };

  const previewBalance  = parseFloat(form.balance) || 0;
  const previewAllowance = parseFloat(form.monthlyAllowance) || 0;
  const previewDaily    = parseFloat(form.dailyBudget) || 0;
  const previewMonthly  = parseFloat(form.monthlyBudget) || 0;
  const previewGoal     = parseFloat(form.savingGoalAmount) || 0;

  return (
    <div className="min-h-screen bg-[#F9FAFB] dark:bg-[#0f1723] flex flex-col items-center justify-center px-4 py-10">
      {/* Logo */}
      <Link href="/" className="flex items-center gap-2.5 mb-6">
        <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-[#6F93A1] to-[#4A7B8C] flex items-center justify-center font-bold text-white text-sm shadow-md">S</div>
        <span className="text-xl font-bold text-[#111827] dark:text-slate-100">SAVERA</span>
      </Link>

      {/* Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-[360px] bg-white dark:bg-[#16202e] rounded-3xl border border-[#e2ecf0] dark:border-[#2a3a4e] shadow-card-lg p-6"
      >
        {/* Header */}
        <div className="flex items-center gap-3 mb-5">
          {step > 1 && (
            <button
              onClick={() => setStep(s => s - 1)}
              className="w-7 h-7 rounded-xl bg-[#f0f6f8] dark:bg-[#1e2a3a] flex items-center justify-center text-[#9ca3af] hover:text-[#6F93A1] transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          )}
          <div>
            <p className="text-sm font-bold text-[#111827] dark:text-slate-100">
              {steps[step - 1].title}
            </p>
            <p className="text-[10px] text-[#9ca3af]">Langkah {step} dari {steps.length}</p>
          </div>
        </div>

        {/* Progress bar */}
        <div className="flex gap-1.5 mb-5">
          {steps.map((s) => (
            <div
              key={s.num}
              className={`flex-1 h-1 rounded-full transition-all duration-500 ${s.num <= step ? "bg-[#6F93A1]" : "bg-[#e2ecf0] dark:bg-[#2a3a4e]"}`}
            />
          ))}
        </div>

        <AnimatePresence mode="wait">
          {/* ── Langkah 1: Saldo & Uang Saku ── */}
          {step === 1 && (
            <motion.div key="s1" initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} transition={{ duration: 0.25 }} className="space-y-4">
              <div>
                <label className={labelClass}>💰 Saldo Saat Ini</label>
                <input
                  type="number"
                  placeholder="Rp 0"
                  value={form.balance}
                  onChange={e => update("balance", e.target.value)}
                  className={inputClass}
                />
                {previewBalance > 0 && (
                  <p className="text-[10px] text-[#6F93A1] font-semibold mt-1">{formatCurrency(previewBalance)}</p>
                )}
                <p className="text-[10px] text-[#9ca3af] mt-1">Berapa uang yang kamu punya sekarang?</p>
              </div>
              <div>
                <label className={labelClass}>📅 Uang Bulanan (Uang Saku)</label>
                <input
                  type="number"
                  placeholder="Rp 0"
                  value={form.monthlyAllowance}
                  onChange={e => update("monthlyAllowance", e.target.value)}
                  className={inputClass}
                />
                {previewAllowance > 0 && (
                  <p className="text-[10px] text-[#6F93A1] font-semibold mt-1">{formatCurrency(previewAllowance)}/bulan</p>
                )}
                <p className="text-[10px] text-[#9ca3af] mt-1">Berapa uang saku yang kamu terima per bulan?</p>
              </div>
              <button
                onClick={() => setStep(2)}
                className="w-full h-10 rounded-xl bg-[#6F93A1] hover:bg-[#4A7B8C] text-white text-sm font-semibold transition-all"
              >
                Lanjut →
              </button>
              <button onClick={handleFinish} className="w-full text-[11px] text-[#9ca3af] hover:text-[#6F93A1] transition-colors">
                Lewati semuanya, atur nanti →
              </button>
            </motion.div>
          )}

          {/* ── Langkah 2: Atur Budget ── */}
          {step === 2 && (
            <motion.div key="s2" initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} transition={{ duration: 0.25 }} className="space-y-4">
              <div>
                <label className={labelClass}>☀️ Budget Harian</label>
                <input
                  type="number"
                  placeholder="Rp 0"
                  value={form.dailyBudget}
                  onChange={e => update("dailyBudget", e.target.value)}
                  className={inputClass}
                />
                {previewDaily > 0 && (
                  <p className="text-[10px] text-[#6F93A1] font-semibold mt-1">{formatCurrency(previewDaily)}/hari</p>
                )}
                <p className="text-[10px] text-[#9ca3af] mt-1">Berapa maksimal pengeluaran per hari?</p>
              </div>
              <div>
                <label className={labelClass}><span className="inline-flex items-center gap-1"><BarChart2 className="w-3 h-3" /> Budget Bulanan</span></label>
                <input
                  type="number"
                  placeholder="Rp 0"
                  value={form.monthlyBudget}
                  onChange={e => update("monthlyBudget", e.target.value)}
                  className={inputClass}
                />
                {previewMonthly > 0 && (
                  <p className="text-[10px] text-[#6F93A1] font-semibold mt-1">{formatCurrency(previewMonthly)}/bulan</p>
                )}
                <p className="text-[10px] text-[#9ca3af] mt-1">Total batas pengeluaran per bulan.</p>
              </div>
              <button
                onClick={() => setStep(3)}
                className="w-full h-10 rounded-xl bg-[#6F93A1] hover:bg-[#4A7B8C] text-white text-sm font-semibold transition-all"
              >
                Lanjut →
              </button>
              <button onClick={handleFinish} className="w-full text-[11px] text-[#9ca3af] hover:text-[#6F93A1] transition-colors">
                Lewati, atur nanti →
              </button>
            </motion.div>
          )}

          {/* ── Langkah 3: Target Tabungan ── */}
          {step === 3 && (
            <motion.div key="s3" initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} transition={{ duration: 0.25 }} className="space-y-4">
              <div>
                <label className={labelClass}><span className="inline-flex items-center gap-1"><Target className="w-3 h-3" /> Nama Target Tabungan</span></label>
                <input
                  placeholder="Contoh: Beli Laptop, Liburan Bali..."
                  value={form.savingGoalName}
                  onChange={e => update("savingGoalName", e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}><span className="inline-flex items-center gap-1"><DollarSign className="w-3 h-3" /> Jumlah Target</span></label>
                <input
                  type="number"
                  placeholder="Rp 0"
                  value={form.savingGoalAmount}
                  onChange={e => update("savingGoalAmount", e.target.value)}
                  className={inputClass}
                />
                {previewGoal > 0 && (
                  <p className="text-[10px] text-[#6F93A1] font-semibold mt-1">{formatCurrency(previewGoal)}</p>
                )}
              </div>
              <div>
                <label className={labelClass}>📅 Tenggat Waktu <span className="text-[#9ca3af] font-normal">(opsional)</span></label>
                <input
                  type="date"
                  value={form.savingGoalDeadline}
                  onChange={e => update("savingGoalDeadline", e.target.value)}
                  min={new Date().toISOString().split("T")[0]}
                  className={inputClass}
                />
              </div>
              <button
                onClick={handleFinish}
                disabled={loading}
                className="w-full h-10 rounded-xl bg-[#6F93A1] hover:bg-[#4A7B8C] text-white text-sm font-semibold transition-all flex items-center justify-center gap-2 disabled:opacity-70"
              >
                {loading
                  ? <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  : <CheckCircle className="w-4 h-4" />
                }
                Selesai & Mulai!
              </button>
              <button onClick={handleFinish} className="w-full text-[11px] text-[#9ca3af] hover:text-[#6F93A1] transition-colors">
                Lewati, atur nanti →
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Step dots */}
      <div className="flex gap-1.5 mt-5">
        {steps.map(s => (
          <motion.div
            key={s.num}
            animate={{ scale: s.num === step ? 1.4 : 1 }}
            className={`w-1.5 h-1.5 rounded-full transition-all duration-300 ${s.num <= step ? "bg-[#6F93A1]" : "bg-[#e2ecf0] dark:bg-[#2a3a4e]"}`}
          />
        ))}
      </div>

      <p className="text-[11px] text-[#9ca3af] mt-4 text-center max-w-[280px]">
        Semua pengaturan ini bisa diubah kapan saja di menu Pengaturan.
      </p>
    </div>
  );
}
