"use client";
import { Suspense } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/Button";
import { XCircle } from "lucide-react";
import Link from "next/link";

export default function PaymentErrorPage() {
  return (
    <Suspense fallback={null}>
      <div className="min-h-screen bg-[#F9FAFB] flex items-center justify-center px-4">
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
          className="max-w-md w-full rounded-3xl bg-white border border-[#e2ecf0] p-8 shadow-card-lg text-center space-y-5">
          <div className="w-20 h-20 rounded-3xl bg-red-50 flex items-center justify-center mx-auto"><XCircle className="w-10 h-10 text-[#FF1717]" /></div>
          <div><h1 className="text-2xl font-bold mb-2 text-[#FF1717]">Pembayaran Gagal ❌</h1><p className="text-[#9ca3af] text-sm">Terjadi kesalahan saat memproses pembayaran.</p></div>
          <div className="flex flex-col gap-2.5">
            <Link href="/topup"><Button className="w-full rounded-2xl">Coba Lagi</Button></Link>
            <Link href="/dashboard"><Button variant="outline" className="w-full rounded-2xl">Ke Dashboard</Button></Link>
          </div>
        </motion.div>
      </div>
    </Suspense>
  );
}
