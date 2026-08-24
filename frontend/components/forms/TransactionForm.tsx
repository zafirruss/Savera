"use client";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { CategoryIcon } from "@/components/ui/CategoryIcon";
import { transactionService } from "@/services/transaction.service";
import { useDataRefreshStore } from "@/store/dataRefreshStore";
import { CATEGORY_LABELS, CATEGORY_COLORS, formatCurrency } from "@/lib/utils";
import toast from "react-hot-toast";
import { ChevronDown } from "lucide-react";

interface Props { type: "INCOME" | "EXPENSE"; onSuccess: () => void; onCancel: () => void; }

const ALL_CATEGORIES = Object.keys(CATEGORY_LABELS);
const sourceOptions   = ["Uang Bulanan","Beasiswa","Kerja Sampingan","Transfer Orang Tua","Hadiah","Lainnya"];

const inputClass = "w-full h-11 bg-[#f0f6f8] dark:bg-[#1e2a3a] border border-[#e2ecf0] dark:border-[#2a3a4e] rounded-2xl px-4 text-sm text-[#374151] dark:text-slate-300 placeholder:text-[#9ca3af] dark:text-slate-500 outline-none focus:border-[#6F93A1] focus:ring-2 focus:ring-[#6F93A1]/20 transition-all";
const labelClass = "block text-xs font-semibold text-[#374151] dark:text-slate-300 mb-1.5";

export default function TransactionForm({ type, onSuccess, onCancel }: Props) {
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    amount: "", category: "", customCategory: "",
    source: "", note: "", transactionDate: new Date().toISOString().split("T")[0],
  });
  const triggerRefresh = useDataRefreshStore((s) => s.triggerRefresh);

  const isIncome     = type === "INCOME";
  const parsedAmount = parseFloat(form.amount.replace(/\./g, "").replace(",", ".")) || 0;

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.replace(/\D/g, "");
    setForm(p => ({ ...p, amount: raw }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (parsedAmount <= 0) { toast.error("Masukkan nominal yang valid"); return; }
    if (!isIncome && !form.category) { toast.error("Pilih kategori"); return; }
    if (!isIncome && form.category === "LAINNYA" && !form.customCategory.trim()) { toast.error("Masukkan nama kategori"); return; }
    setLoading(true);
    try {
      await transactionService.create({
        type, amount: parsedAmount,
        category:       isIncome ? undefined : form.category,
        customCategory: form.category === "LAINNYA" ? form.customCategory : undefined,
        source:         isIncome ? form.source : undefined,
        note:           form.note || undefined,
        transactionDate: form.transactionDate,
      });
      toast.success(isIncome ? "Pemasukan berhasil dicatat!" : "Pengeluaran berhasil dicatat!");
      // Trigger global refresh — semua halaman yang listen akan auto-refresh
      triggerRefresh();
      onSuccess();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Gagal menyimpan transaksi");
    } finally { setLoading(false); }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Amount */}
      <div>
        <label className={labelClass}>Nominal (Rp)</label>
        <div className="relative">
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-[#6F93A1]">Rp</span>
          <input
            type="text"
            inputMode="numeric"
            placeholder="0"
            value={form.amount ? parseInt(form.amount).toLocaleString("id-ID") : ""}
            onChange={handleAmountChange}
            className={`${inputClass} pl-10 text-base font-bold`}
            required
          />
        </div>
        <div className={`flex items-center justify-between mt-1.5 ${parsedAmount <= 0 ? "invisible" : ""}`}>
          <p className={`text-xs font-bold ${isIncome ? "text-emerald-600" : "text-[#FF1717]"}`}>
            {isIncome ? "+" : "−"} {parsedAmount > 0 ? formatCurrency(parsedAmount) : "Rp 0"}
          </p>
        </div>
      </div>

      {/* Category (expense) or Source (income) */}
      {!isIncome ? (
        <>
          <div>
            <label className={labelClass}>Kategori</label>
            <div className="grid grid-cols-5 gap-2">
              {ALL_CATEGORIES.map(cat => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setForm(p => ({ ...p, category: cat }))}
                  className={`flex flex-col items-center gap-1.5 p-2.5 rounded-2xl border-2 transition-all ${
                    form.category === cat
                      ? "border-[#6F93A1] bg-[#6F93A1]/8 dark:bg-[#6F93A1]/10"
                      : "border-[#e2ecf0] dark:border-[#2a3a4e] bg-[#f0f6f8] dark:bg-[#1e2a3a] hover:border-[#6F93A1]/50"
                  }`}
                >
                  <CategoryIcon category={cat} size={18} />
                  <span className="text-[9px] font-semibold text-[#374151] dark:text-slate-300 text-center leading-tight">
                    {CATEGORY_LABELS[cat]}
                  </span>
                </button>
              ))}
            </div>
          </div>
          {form.category === "LAINNYA" && (
            <div>
              <label className={labelClass}>Nama Kategori</label>
              <input placeholder="Contoh: Langganan Netflix" value={form.customCategory}
                onChange={e => setForm(p => ({ ...p, customCategory: e.target.value }))} className={inputClass} />
            </div>
          )}
        </>
      ) : (
        <div>
          <label className={labelClass}>Sumber Dana</label>
          <div className="relative">
            <select value={form.source} onChange={e => setForm(p => ({ ...p, source: e.target.value }))}
              className={`${inputClass} appearance-none pr-10 cursor-pointer`}>
              <option value="">Pilih sumber</option>
              {sourceOptions.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
            <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6F93A1] pointer-events-none" />
          </div>
        </div>
      )}

      {/* Notes */}
      <div>
        <label className={labelClass}>Catatan (opsional)</label>
        <input placeholder="Tambahkan catatan..." value={form.note}
          onChange={e => setForm(p => ({ ...p, note: e.target.value }))} className={inputClass} />
      </div>

      {/* Date */}
      <div>
        <label className={labelClass}>Tanggal</label>
        <input type="date" value={form.transactionDate}
          onChange={e => setForm(p => ({ ...p, transactionDate: e.target.value }))}
          max={new Date().toISOString().split("T")[0]} className={inputClass} />
      </div>

      {/* Actions */}
      <div className="flex gap-3 pt-2">
        <button type="button" onClick={onCancel}
          className="flex-1 h-11 rounded-2xl border border-[#e2ecf0] dark:border-[#2a3a4e] text-[#374151] dark:text-slate-300 text-sm font-semibold hover:bg-[#f0f6f8] transition-colors">
          Batal
        </button>
        <button type="submit" disabled={loading}
          className="flex-1 h-11 rounded-2xl text-white text-sm font-semibold bg-[#6F93A1] hover:bg-[#4A7B8C] transition-all flex items-center justify-center gap-2">
          {loading && <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />}
          {isIncome ? "Tambah Pemasukan" : "Tambah Pengeluaran"}
        </button>
      </div>
    </form>
  );
}
