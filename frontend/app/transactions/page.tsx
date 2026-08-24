"use client";
import { useState, useEffect } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { TransactionSkeleton } from "@/components/ui/Skeleton";
import TransactionForm from "@/components/forms/TransactionForm";
import { useTransactions } from "@/hooks/useTransactions";
import { useDataRefreshStore } from "@/store/dataRefreshStore";
import { exportService } from "@/services/export.service";
import { transactionService } from "@/services/transaction.service";
import { formatCurrency, formatDateShort, CATEGORY_LABELS } from "@/lib/utils";
import { CategoryIcon, IncomeIcon } from "@/components/ui/CategoryIcon";
import { ArrowUpCircle, ArrowDownCircle, Download, Search, X, ChevronDown } from "lucide-react";
import toast from "react-hot-toast";

const typeOptions    = [{ value: "", label: "Semua Tipe" }, { value: "INCOME", label: "Pemasukan" }, { value: "EXPENSE", label: "Pengeluaran" }];
const catOptions     = [{ value: "", label: "Semua" }, ...Object.entries(CATEGORY_LABELS).map(([v, l]) => ({ value: v, label: l }))];
const sortOptions    = [{ value: "date_desc", label: "Terbaru" }, { value: "date_asc", label: "Terlama" }, { value: "amount_desc", label: "Terbesar" }, { value: "amount_asc", label: "Terkecil" }];

const selectClass = "h-9 bg-[#f0f6f8] dark:bg-[#1e2a3a] border border-[#e2ecf0] dark:border-[#2a3a4e] rounded-xl px-3 text-xs font-medium text-[#374151] dark:text-slate-300 appearance-none outline-none focus:border-[#6F93A1] transition-all cursor-pointer pr-7";

export default function TransactionsPage() {
  useEffect(() => { document.title = "Riwayat Transaksi | SAVERA"; }, []);

  const [txModal, setTxModal] = useState<"INCOME" | "EXPENSE" | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [page, setPage]         = useState(1);
  const [search, setSearch]     = useState("");
  const [sort, setSort]         = useState("date_desc");
  const [filters, setFilters]   = useState({ type: "", category: "", startDate: "", endDate: "" });
  const [showFilters, setShowFilters] = useState(false);

  const { transactions, total, totalPages, loading, refetch } = useTransactions({ ...filters, page, limit: 20 } as any);
  const triggerRefresh = useDataRefreshStore((s) => s.triggerRefresh);

  const filtered = transactions
    .filter(tx => {
      if (!search) return true;
      const cat = CATEGORY_LABELS[tx.category || ""] || tx.customCategory || "";
      return [cat, tx.source || "", tx.note || ""].some(s => s.toLowerCase().includes(search.toLowerCase()));
    })
    .sort((a, b) => {
      const aA = typeof a.amount === "number" ? a.amount : parseFloat(String(a.amount));
      const bA = typeof b.amount === "number" ? b.amount : parseFloat(String(b.amount));
      if (sort === "amount_desc") return bA - aA;
      if (sort === "amount_asc")  return aA - bA;
      if (sort === "date_asc") return new Date(a.transactionDate).getTime() - new Date(b.transactionDate).getTime();
      return new Date(b.transactionDate).getTime() - new Date(a.transactionDate).getTime();
    });

  const handleDelete = async () => {
    if (!deleteId) return;
    setDeleting(true);
    try {
      await transactionService.delete(deleteId);
      toast.success("Transaksi berhasil dihapus");
      triggerRefresh(); // update semua halaman
      refetch();
    }
    catch { toast.error("Gagal menghapus transaksi"); }
    finally { setDeleting(false); setDeleteId(null); }
  };

  const handleExport = async (format: "xlsx" | "csv") => {
    try {
      const res = await exportService.exportTransactions(format, { startDate: filters.startDate, endDate: filters.endDate });
      const url = URL.createObjectURL(res.data);
      const a   = document.createElement("a"); a.href = url; a.download = `savera_transaksi.${format}`; a.click();
      URL.revokeObjectURL(url);
      toast.success(`Export ${format.toUpperCase()} berhasil!`);
    } catch { toast.error("Export gagal"); }
  };

  const hasFilter = Object.values(filters).some(v => v !== "");
  const clearAll  = () => { setFilters({ type: "", category: "", startDate: "", endDate: "" }); setSearch(""); setPage(1); };

  return (
    <DashboardLayout>
      <div className="space-y-4 max-w-4xl animate-fade-in">

        {/* Header */}
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <h1 className="text-xl font-bold text-[#111827] dark:text-slate-100">Transaksi</h1>
            <p className="text-sm text-[#9ca3af] dark:text-slate-500">{total} transaksi total</p>
          </div>
          <div className="flex gap-2">
            <button onClick={() => handleExport("xlsx")}
              className="flex items-center gap-1.5 text-xs font-semibold bg-[#6F93A1] text-white px-3 py-2 rounded-xl hover:bg-[#4A7B8C] transition-colors">
              <Download className="w-3.5 h-3.5" /> XLSX
            </button>
            <button onClick={() => handleExport("csv")}
              className="flex items-center gap-1.5 text-xs font-semibold bg-white dark:bg-[#16202e] border border-[#e2ecf0] dark:border-[#2a3a4e] text-[#374151] dark:text-slate-300 px-3 py-2 rounded-xl hover:bg-[#f0f6f8] transition-colors">
              <Download className="w-3.5 h-3.5" /> CSV
            </button>
          </div>
        </div>

        {/* Search + filters bar */}
        <div className="flex gap-2 flex-wrap">
          <div className="relative flex-1 min-w-[180px]">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#9ca3af] dark:text-slate-500 pointer-events-none" />
            <input
              value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Cari transaksi..."
              className="w-full h-9 pl-9 pr-8 bg-[#f0f6f8] dark:bg-[#1e2a3a] border border-[#e2ecf0] dark:border-[#2a3a4e] rounded-xl text-xs font-medium text-[#374151] dark:text-slate-300 placeholder:text-[#9ca3af] dark:text-slate-500 outline-none focus:border-[#6F93A1] transition-all"
            />
            {search && (
              <button onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#9ca3af] dark:text-slate-500 hover:text-[#374151] dark:text-slate-300">
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          <div className="relative">
            <select value={filters.type} onChange={e => { setFilters(p => ({ ...p, type: e.target.value })); setPage(1); }} className={selectClass}>
              {typeOptions.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
            <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3 h-3 text-[#9ca3af] dark:text-slate-500 pointer-events-none" />
          </div>
          <div className="relative">
            <select value={sort} onChange={e => setSort(e.target.value)} className={selectClass}>
              {sortOptions.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
            <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3 h-3 text-[#9ca3af] dark:text-slate-500 pointer-events-none" />
          </div>
          {hasFilter && (
            <button onClick={clearAll} className="text-xs font-medium text-[#FF1717] flex items-center gap-1 px-2">
              <X className="w-3.5 h-3.5" /> Reset
            </button>
          )}
        </div>

        {/* Quick add buttons */}
        <div className="flex gap-2.5">
          <button onClick={() => setTxModal("INCOME")}
            className="flex items-center gap-2 bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm font-semibold px-4 py-2.5 rounded-2xl hover:bg-emerald-100 transition-colors flex-1 sm:flex-none justify-center">
            <ArrowUpCircle className="w-4 h-4" /> Pemasukan
          </button>
          <button onClick={() => setTxModal("EXPENSE")}
            className="flex items-center gap-2 bg-red-50 border border-red-200 text-[#FF1717] text-sm font-semibold px-4 py-2.5 rounded-2xl hover:bg-red-100 transition-colors flex-1 sm:flex-none justify-center">
            <ArrowDownCircle className="w-4 h-4" /> Pengeluaran
          </button>
        </div>

        {/* Transaction list */}
        <div className="bg-white dark:bg-[#16202e] rounded-3xl border border-[#e2ecf0] dark:border-[#2a3a4e] shadow-card overflow-hidden">
          {loading ? (
            <div className="divide-y divide-[#f0f6f8] dark:divide-[#2a3a4e]">
              {Array.from({ length: 6 }).map((_, i) => <TransactionSkeleton key={i} />)}
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-16 text-[#9ca3af] dark:text-slate-500">
              <ArrowUpCircle className="w-12 h-12 mx-auto mb-3 opacity-20" />
              <p className="font-semibold text-[#374151] dark:text-slate-300">
                {search || hasFilter ? "Tidak ada yang cocok" : "Belum ada transaksi"}
              </p>
              <p className="text-sm mt-1">
                {search || hasFilter ? "Coba ubah filter pencarian" : "Mulai catat keuanganmu!"}
              </p>
              {(search || hasFilter) && (
                <button onClick={clearAll} className="text-[#6F93A1] text-sm mt-3 hover:underline">Reset filter</button>
              )}
            </div>
          ) : (
            <div className="divide-y divide-[#f9fafb] dark:divide-[#2a3a4e]">
              {filtered.map((tx, i) => {
                const amount = typeof tx.amount === "number" ? tx.amount : parseFloat(String(tx.amount));
                const balance = typeof tx.remainingBalance === "number" ? tx.remainingBalance : parseFloat(String(tx.remainingBalance));
                const isIncome = tx.type === "INCOME";
                const label    = isIncome
                  ? (tx.source || "Pemasukan")
                  : (CATEGORY_LABELS[tx.category || ""] || tx.customCategory || "Pengeluaran");

                return (
                <div key={tx.id}
                    className="flex items-center gap-3 px-5 py-3.5 hover:bg-[#f9fafb] dark:hover:bg-[#1e2a3a] transition-colors group animate-fade-in">
                    {/* Icon */}
                    <div className="flex-shrink-0">
                      {isIncome
                        ? <IncomeIcon size={18} />
                        : <CategoryIcon category={tx.category || "LAINNYA"} size={18} boxed />
                      }
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-[#374151] dark:text-slate-300 truncate">{label}</p>
                      <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                        <p className="text-xs text-[#9ca3af] dark:text-slate-500">{formatDateShort(tx.transactionDate)}</p>
                        {tx.note && <span className="text-xs text-[#9ca3af] dark:text-slate-500 truncate max-w-[120px]">· {tx.note}</span>}
                      </div>
                    </div>

                    {/* Amount */}
                    <div className="text-right flex-shrink-0">
                      <p className={`text-sm font-bold font-mono ${isIncome ? "text-emerald-600" : "text-[#FF1717]"}`}>
                        {isIncome ? "+" : "−"}{formatCurrency(amount)}
                      </p>
                      <p className="text-[10px] text-[#9ca3af] dark:text-slate-500 font-mono mt-0.5">{formatCurrency(balance)}</p>
                    </div>

                    {/* Delete */}
                    <button onClick={() => setDeleteId(tx.id)}
                      className="opacity-0 group-hover:opacity-100 w-7 h-7 rounded-xl flex items-center justify-center text-[#FF1717] hover:bg-red-50 transition-all ml-1 flex-shrink-0 text-sm font-bold">
                      ×
                    </button>
                </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between">
            <p className="text-xs text-[#9ca3af] dark:text-slate-500">Halaman {page} dari {totalPages}</p>
            <div className="flex gap-2">
              <button disabled={page === 1} onClick={() => setPage(p => p - 1)}
                className="text-xs font-semibold px-3 py-1.5 rounded-xl border border-[#e2ecf0] dark:border-[#2a3a4e] text-[#374151] dark:text-slate-300 hover:bg-[#f0f6f8] disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
                ← Sebelumnya
              </button>
              <button disabled={page === totalPages} onClick={() => setPage(p => p + 1)}
                className="text-xs font-semibold px-3 py-1.5 rounded-xl border border-[#e2ecf0] dark:border-[#2a3a4e] text-[#374151] dark:text-slate-300 hover:bg-[#f0f6f8] disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
                Berikutnya →
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Modals */}
      <Modal isOpen={!!txModal} onClose={() => setTxModal(null)}
        title={txModal === "INCOME" ? "Tambah Pemasukan" : "Tambah Pengeluaran"}>
        {txModal && (
          <TransactionForm type={txModal}
            onSuccess={() => { setTxModal(null); refetch(); }}
            onCancel={() => setTxModal(null)} />
        )}
      </Modal>

      <ConfirmDialog isOpen={!!deleteId} title="Hapus Transaksi?"
        message="Transaksi ini akan dihapus permanen dan saldo akan dikembalikan."
        confirmLabel="Ya, Hapus" onConfirm={handleDelete} onCancel={() => setDeleteId(null)} loading={deleting} />
    </DashboardLayout>
  );
}
