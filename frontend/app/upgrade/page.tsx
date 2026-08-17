"use client";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/Button";
import api from "@/services/api";
import { Check, X, Zap, Crown, Star, Shield } from "lucide-react";
import toast from "react-hot-toast";

const formatRupiah = (n: number) => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(n);

export default function UpgradePage() {
  useEffect(() => { document.title = "SAVERA PRO | SAVERA"; }, []);
  const [billing, setBilling] = useState<"monthly" | "yearly">("yearly");
  const [data, setData]       = useState<any>(null);

  useEffect(() => { api.get("/subscription").then(r => setData(r.data.data)).catch(() => {}); }, []);

  const perMonth = billing === "yearly" ? Math.round((data?.pricing?.yearly || 249000) / 12) : (data?.pricing?.monthly || 29000);
  const features  = data?.features || [];

  const handleUpgrade = () => toast("Fitur pembayaran segera hadir! Hubungi tim SAVERA untuk early access.", { icon: "🚀", duration: 5000 });

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto space-y-8 animate-fade-in">
        {/* Hero */}
        <motion.div initial={{ opacity: 0, y: -15 }} animate={{ opacity: 1, y: 0 }} className="text-center">
          <div className="inline-flex items-center gap-2 bg-amber-50 border border-amber-200 rounded-full px-4 py-1.5 text-sm text-amber-600 font-bold mb-4">
            <Crown className="w-4 h-4" /> SAVERA PRO
          </div>
          <h1 className="text-2xl md:text-3xl font-bold mb-3 text-[#111827] dark:text-slate-100">
            Upgrade ke <span className="text-[#6F93A1]">SAVERA PRO</span>
          </h1>
          <p className="text-[#6b7280] max-w-xl mx-auto">Fitur lengkap tanpa batas untuk mengelola keuangan lebih cerdas dan maksimal</p>
        </motion.div>

        {/* Billing toggle */}
        <div className="flex justify-center">
          <div className="flex items-center gap-1 bg-[#f0f6f8] dark:bg-[#1e2a3a] p-1 rounded-2xl">
            <button onClick={() => setBilling("monthly")}
              className={`px-5 py-2 rounded-xl text-sm font-semibold transition-all ${billing === "monthly" ? "bg-white dark:bg-[#16202e] text-[#111827] dark:text-slate-100 shadow-sm" : "text-[#9ca3af] dark:text-slate-500"}`}>
              Bulanan
            </button>
            <button onClick={() => setBilling("yearly")}
              className={`px-5 py-2 rounded-xl text-sm font-semibold transition-all ${billing === "yearly" ? "bg-white dark:bg-[#16202e] text-[#111827] dark:text-slate-100 shadow-sm" : "text-[#9ca3af] dark:text-slate-500"}`}>
              Tahunan
              <span className="ml-2 text-[10px] bg-emerald-50 text-emerald-600 px-1.5 py-0.5 rounded-full font-bold border border-emerald-200">Hemat 28%</span>
            </button>
          </div>
        </div>

        {/* Pricing cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="bg-white dark:bg-[#16202e] rounded-3xl border border-[#e2ecf0] dark:border-[#2a3a4e] p-6 shadow-card">
            <p className="font-bold text-[#9ca3af] dark:text-slate-500 text-xs uppercase tracking-widest mb-2">GRATIS</p>
            <p className="text-4xl font-bold text-[#111827] dark:text-slate-100 mb-1">Rp 0</p>
            <p className="text-[#9ca3af] dark:text-slate-500 text-sm mb-5">Selamanya</p>
            <ul className="space-y-2.5 mb-6">
              {["50 transaksi/bulan","3 target tabungan","Export CSV saja","1 orang tua terhubung","Analitik 1 bulan"].map(f => (
                <li key={f} className="flex items-center gap-2.5 text-sm text-[#374151] dark:text-slate-300"><Check className="w-4 h-4 text-emerald-500 flex-shrink-0" /> {f}</li>
              ))}
              {["Smart insights harian","Achievement system","Priority support"].map(f => (
                <li key={f} className="flex items-center gap-2.5 text-sm text-[#9ca3af] dark:text-slate-500"><X className="w-4 h-4 flex-shrink-0" /> {f}</li>
              ))}
            </ul>
            <Button variant="outline" className="w-full rounded-2xl" disabled>Plan Saat Ini</Button>
          </div>

          <div className="rounded-3xl bg-gradient-to-br from-[#6F93A1] to-[#4A7B8C] p-6 relative overflow-hidden shadow-teal">
            <div className="absolute top-4 right-4 bg-amber-400 text-amber-900 text-[10px] font-bold px-2.5 py-1 rounded-full">POPULER</div>
            <div className="flex items-center gap-2 mb-2">
              <Crown className="w-4 h-4 text-amber-300" />
              <p className="font-bold text-white/80 text-xs uppercase tracking-widest">PRO</p>
            </div>
            <div className="flex items-end gap-2">
              <p className="text-4xl font-bold text-white">{formatRupiah(perMonth)}</p>
              <p className="text-white/70 mb-1">/bulan</p>
            </div>
            {billing === "yearly" && <p className="text-sm text-white/70 mt-1">Ditagih tahunan ({formatRupiah(data?.pricing?.yearly || 249000)}/tahun)</p>}
            <ul className="space-y-2.5 mb-6 mt-5">
              {["Transaksi tak terbatas","Target tabungan unlimited","Export CSV + XLSX","Analitik 12 bulan","Semua kategori budget","Multiple orang tua","Smart insights harian","Achievement system penuh","Priority support 24 jam"].map(f => (
                <li key={f} className="flex items-center gap-2.5 text-sm text-white"><Check className="w-4 h-4 text-amber-300 flex-shrink-0" /> {f}</li>
              ))}
            </ul>
            <Button onClick={handleUpgrade} className="w-full bg-white dark:bg-[#16202e] hover:bg-[#f0f6f8] text-[#4A7B8C] font-bold h-12 text-base rounded-2xl">
              <Zap className="w-4 h-4 mr-2" /> Upgrade Sekarang
            </Button>
            <p className="text-center text-xs text-white/70 mt-3">Bisa batal kapan saja · Pembayaran aman</p>
          </div>
        </div>

        {/* Comparison table */}
        {features.length > 0 && (
          <div className="bg-white dark:bg-[#16202e] rounded-3xl border border-[#e2ecf0] dark:border-[#2a3a4e] shadow-card overflow-hidden">
            <div className="px-6 py-4 border-b border-[#f0f6f8]"><h3 className="font-bold text-[#111827] dark:text-slate-100">Perbandingan Fitur Lengkap</h3></div>
            <div className="divide-y divide-[#f0f6f8] dark:divide-[#2a3a4e]">
              <div className="grid grid-cols-3 px-6 py-3 bg-[#f9fafb] dark:bg-[#1a2433]">
                <p className="text-xs font-bold text-[#9ca3af] dark:text-slate-500 uppercase">Fitur</p>
                <p className="text-xs font-bold text-[#9ca3af] dark:text-slate-500 uppercase text-center">Gratis</p>
                <p className="text-xs font-bold text-[#6F93A1] uppercase text-center">PRO</p>
              </div>
              {features.map((f: any) => (
                <div key={f.id} className="grid grid-cols-3 px-6 py-4 items-center">
                  <div className="flex items-center gap-2.5"><span className="text-lg">{f.icon}</span><p className="text-sm font-medium text-[#374151] dark:text-slate-300">{f.name}</p></div>
                  <p className="text-sm text-[#9ca3af] dark:text-slate-500 text-center">{f.free}</p>
                  <p className="text-sm text-center font-semibold text-[#6F93A1]">{f.pro}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Trust signals */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { icon: Shield, title: "Pembayaran Aman", desc: "Diproses via Midtrans dengan enkripsi SSL" },
            { icon: Star,   title: "Garansi 7 Hari",   desc: "Tidak puas? Refund penuh tanpa pertanyaan" },
            { icon: Zap,    title: "Aktif Instan",      desc: "Akses PRO langsung setelah pembayaran" },
          ].map(item => (
            <div key={item.title} className="flex gap-3 items-start p-4 rounded-2xl bg-white dark:bg-[#16202e] border border-[#e2ecf0] dark:border-[#2a3a4e] shadow-card">
              <div className="w-9 h-9 rounded-xl bg-[#f0f6f8] dark:bg-[#1e2a3a] flex items-center justify-center flex-shrink-0"><item.icon className="w-5 h-5 text-[#6F93A1]" /></div>
              <div>
                <p className="font-semibold text-sm text-[#374151] dark:text-slate-300">{item.title}</p>
                <p className="text-xs text-[#9ca3af] dark:text-slate-500 mt-0.5">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}
