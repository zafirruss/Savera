"use client";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/Button";
import { paymentService } from "@/services/payment.service";
import { formatCurrency } from "@/lib/utils";
import { Receipt, CheckCircle, Clock, XCircle, AlertCircle } from "lucide-react";
import Link from "next/link";

const statusConfig: Record<string, { icon: any; label: string; color: string; bg: string }> = {
  SUCCESS:   { icon: CheckCircle, label: "Berhasil",   color: "text-emerald-600", bg: "bg-emerald-50" },
  PENDING:   { icon: Clock,       label: "Menunggu",   color: "text-amber-600",   bg: "bg-amber-50"   },
  FAILED:    { icon: XCircle,     label: "Gagal",       color: "text-[#FF1717]",  bg: "bg-red-50"     },
  EXPIRED:   { icon: AlertCircle, label: "Kadaluarsa",  color: "text-[#9ca3af] dark:text-slate-500",  bg: "bg-[#f0f6f8] dark:bg-[#1e2a3a]"  },
  CANCELLED: { icon: XCircle,     label: "Dibatalkan",  color: "text-[#9ca3af] dark:text-slate-500",  bg: "bg-[#f0f6f8] dark:bg-[#1e2a3a]"  },
};
const typeLabels: Record<string, string> = { UPGRADE_PRO: "👑 Upgrade PRO" };

export default function PaymentHistoryPage() {
  useEffect(() => { document.title = "Riwayat Pembayaran | SAVERA"; }, []);
  const [data, setData] = useState<any>({ payments: [], total: 0, totalPages: 0 });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => { setLoading(true); paymentService.getHistory({ page, limit: 10 }).then(r => setData(r.data.data)).finally(() => setLoading(false)); }, [page]);

  return (
    <DashboardLayout>
      <div className="space-y-5 max-w-2xl animate-fade-in">
        <div className="flex items-center justify-between">
          <div><h1 className="text-xl font-bold text-[#111827] dark:text-slate-100">Riwayat Pembayaran</h1><p className="text-sm text-[#9ca3af] dark:text-slate-500">{data.total} transaksi</p></div>
        </div>

        {loading ? (
          <div className="flex justify-center py-16"><div className="w-8 h-8 border-2 border-[#6F93A1] border-t-transparent rounded-full animate-spin" /></div>
        ) : data.payments.length === 0 ? (
          <div className="text-center py-20 bg-white dark:bg-[#16202e] rounded-3xl border border-[#e2ecf0] dark:border-[#2a3a4e] shadow-card">
            <Receipt className="w-14 h-14 mx-auto mb-4 text-[#9ca3af] dark:text-slate-500 opacity-40" />
            <h3 className="text-base font-bold text-[#374151] dark:text-slate-300 mb-2">Belum ada riwayat</h3>
            <p className="text-[#9ca3af] dark:text-slate-500 text-sm">Upgrade ke PRO untuk menikmati fitur premium SAVERA.</p>
          </div>
        ) : (
          <div className="bg-white dark:bg-[#16202e] rounded-3xl border border-[#e2ecf0] dark:border-[#2a3a4e] shadow-card overflow-hidden">
            <div className="divide-y divide-[#f9fafb] dark:divide-[#2a3a4e]">
              {data.payments.map((p: any, i: number) => {
                const cfg = statusConfig[p.status] || statusConfig.PENDING;
                return (
                  <motion.div key={p.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }}
                    className="flex items-center gap-4 px-5 py-4">
                    <div className={`w-10 h-10 rounded-2xl flex items-center justify-center ${cfg.bg} flex-shrink-0`}><cfg.icon className={`w-5 h-5 ${cfg.color}`} /></div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm text-[#374151] dark:text-slate-300">{typeLabels[p.type] || p.type}</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <p className="text-xs text-[#9ca3af] dark:text-slate-500">{p.channel?.replace(/_/g, " ") || "—"}</p>
                        <span className="text-[#9ca3af] dark:text-slate-500">·</span>
                        <p className="text-xs text-[#9ca3af] dark:text-slate-500">{new Date(p.createdAt).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}</p>
                      </div>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className="font-bold font-mono text-sm text-[#111827] dark:text-slate-100">{formatCurrency(parseFloat(p.amount))}</p>
                      <span className={`inline-block mt-0.5 text-[10px] font-semibold px-2 py-0.5 rounded-full ${cfg.bg} ${cfg.color}`}>{cfg.label}</span>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        )}

        {data.totalPages > 1 && (
          <div className="flex items-center justify-between">
            <p className="text-xs text-[#9ca3af] dark:text-slate-500">Halaman {page} dari {data.totalPages}</p>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" disabled={page === 1} onClick={() => setPage(p => p - 1)} className="rounded-xl">Sebelumnya</Button>
              <Button variant="outline" size="sm" disabled={page === data.totalPages} onClick={() => setPage(p => p + 1)} className="rounded-xl">Berikutnya</Button>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
