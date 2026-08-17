"use client";
import { Suspense, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/Button";
import { CheckCircle, XCircle, Clock } from "lucide-react";
import Link from "next/link";

function FinishContent() {
  useEffect(() => { document.title = "Status Pembayaran | SAVERA"; }, []);
  const params = useSearchParams();
  const status = params.get("status") || "success";
  const orderId = params.get("orderId") || params.get("order_id") || "";
  const isSuccess = ["success", "settlement", "capture"].includes(status);
  const isPending = status === "pending";

  return (
    <div className="min-h-screen bg-[#F9FAFB] flex items-center justify-center px-4">
      <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
        className="max-w-md w-full rounded-3xl bg-white border border-[#e2ecf0] p-8 shadow-card-lg text-center space-y-5">
        <div className={`w-20 h-20 rounded-3xl flex items-center justify-center mx-auto ${isSuccess ? "bg-emerald-50" : isPending ? "bg-amber-50" : "bg-red-50"}`}>
          {isSuccess ? <CheckCircle className="w-10 h-10 text-emerald-600" /> : isPending ? <Clock className="w-10 h-10 text-amber-500" /> : <XCircle className="w-10 h-10 text-[#FF1717]" />}
        </div>
        <div>
          <h1 className={`text-2xl font-bold mb-2 ${isSuccess ? "text-emerald-600" : isPending ? "text-amber-600" : "text-[#FF1717]"}`}>
            {isSuccess ? "Pembayaran Berhasil! 🎉" : isPending ? "Menunggu Pembayaran ⏳" : "Pembayaran Gagal ❌"}
          </h1>
          <p className="text-[#9ca3af] text-sm">
            {isSuccess ? "Saldo kamu sudah ditambahkan." : isPending ? "Selesaikan pembayaran sesuai instruksi." : "Pembayaran tidak berhasil."}
          </p>
        </div>
        {orderId && <div className="p-3 rounded-2xl bg-[#f0f6f8]"><p className="text-xs text-[#9ca3af] mb-1">Order ID</p><p className="font-mono text-xs break-all">{orderId}</p></div>}
        <div className="flex flex-col gap-2.5 pt-2">
          <Link href="/dashboard"><Button className="w-full rounded-2xl">Ke Dashboard</Button></Link>
          <Link href="/payment/history"><Button variant="outline" className="w-full rounded-2xl">Riwayat Pembayaran</Button></Link>
        </div>
      </motion.div>
    </div>
  );
}

export default function PaymentFinishPage() {
  return <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><div className="w-8 h-8 border-2 border-[#6F93A1] border-t-transparent rounded-full animate-spin" /></div>}><FinishContent /></Suspense>;
}
