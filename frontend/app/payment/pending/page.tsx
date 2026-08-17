"use client";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/Button";
import { Clock } from "lucide-react";
import Link from "next/link";

function PendingContent() {
  const params = useSearchParams();
  const orderId = params.get("orderId") || "";
  return (
    <div className="min-h-screen bg-[#F9FAFB] flex items-center justify-center px-4">
      <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
        className="max-w-md w-full rounded-3xl bg-white border border-[#e2ecf0] p-8 shadow-card-lg text-center space-y-5">
        <div className="w-20 h-20 rounded-3xl bg-amber-50 flex items-center justify-center mx-auto"><Clock className="w-10 h-10 text-amber-500" /></div>
        <div><h1 className="text-2xl font-bold mb-2 text-amber-600">Menunggu Pembayaran ⏳</h1><p className="text-[#9ca3af] text-sm">Selesaikan dalam 24 jam.</p></div>
        {orderId && <div className="p-3 rounded-2xl bg-[#f0f6f8]"><p className="text-xs text-[#9ca3af] mb-1">Order ID</p><p className="font-mono text-xs break-all">{orderId}</p></div>}
        <div className="flex flex-col gap-2.5">
          <Link href="/dashboard"><Button className="w-full rounded-2xl">Ke Dashboard</Button></Link>
          <Link href="/payment/history"><Button variant="outline" className="w-full rounded-2xl">Cek Status</Button></Link>
        </div>
      </motion.div>
    </div>
  );
}

export default function PaymentPendingPage() {
  return <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><div className="w-8 h-8 border-2 border-[#6F93A1] border-t-transparent rounded-full animate-spin" /></div>}><PendingContent /></Suspense>;
}
