"use client";
import { useEffect } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/Button";
import { AlertCircle, RefreshCw, Home } from "lucide-react";
import Link from "next/link";

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error("Global error:", error); }, [error]);
  return (
    <div className="min-h-screen bg-[#F9FAFB] flex items-center justify-center px-4">
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="text-center max-w-md">
        <div className="w-20 h-20 rounded-3xl bg-red-50 flex items-center justify-center mx-auto mb-6">
          <AlertCircle className="w-10 h-10 text-[#FF1717]" />
        </div>
        <h1 className="text-2xl font-bold text-[#111827] mb-3">Terjadi Kesalahan</h1>
        <p className="text-[#6b7280] mb-6">Maaf, ada sesuatu yang tidak berjalan dengan baik.</p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Button onClick={reset} className="flex items-center gap-2 rounded-2xl"><RefreshCw className="w-4 h-4" /> Coba Lagi</Button>
          <Link href="/dashboard"><Button variant="outline" className="flex items-center gap-2 w-full rounded-2xl"><Home className="w-4 h-4" /> Ke Dashboard</Button></Link>
        </div>
      </motion.div>
    </div>
  );
}
