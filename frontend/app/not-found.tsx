"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import { Home, ArrowLeft, Compass } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#F9FAFB] dark:bg-[#0f1723] flex flex-col items-center justify-center px-6 text-center">
      {/* Animated 404 */}
      <motion.div
        initial={{ opacity: 0, scale: 0.5 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: "spring", stiffness: 200, damping: 20 }}
        className="relative mb-8 select-none"
      >
        <div className="absolute inset-0 bg-[#6F93A1]/10 dark:bg-[#6F93A1]/20 rounded-full blur-3xl scale-150" />
        <div className="relative text-[120px] sm:text-[180px] font-black leading-none bg-gradient-to-br from-[#6F93A1] via-[#4A7B8C] to-[#6F93A1] bg-clip-text text-transparent">
          404
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="w-16 h-16 rounded-3xl bg-gradient-to-br from-[#6F93A1] to-[#4A7B8C] flex items-center justify-center mb-6 shadow-[0_8px_24px_rgba(111,147,161,0.35)]"
      >
        <Compass className="w-8 h-8 text-white" />
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <h1 className="text-2xl sm:text-3xl font-bold text-[#111827] dark:text-slate-100 mb-3">
          Halaman Tidak Ditemukan
        </h1>
        <p className="text-[#6b7280] dark:text-slate-400 max-w-sm mx-auto mb-8 leading-relaxed">
          Ups! Halaman yang kamu cari tidak ada atau sudah dipindahkan.
          Kembali ke beranda untuk melanjutkan.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            href="/dashboard"
            className="inline-flex items-center justify-center gap-2 bg-[#6F93A1] hover:bg-[#4A7B8C] text-white px-6 py-3 rounded-2xl font-semibold transition-all hover:shadow-[0_4px_16px_rgba(111,147,161,0.35)] hover:-translate-y-0.5"
          >
            <Home className="w-4 h-4" />
            Ke Dashboard
          </Link>
          <button
            onClick={() => window.history.back()}
            className="inline-flex items-center justify-center gap-2 bg-white dark:bg-[#16202e] border border-[#e2ecf0] dark:border-[#2a3a4e] text-[#374151] dark:text-slate-300 px-6 py-3 rounded-2xl font-semibold transition-all hover:border-[#6F93A1] hover:text-[#6F93A1] hover:shadow-md"
          >
            <ArrowLeft className="w-4 h-4" />
            Kembali
          </button>
        </div>
      </motion.div>

      {/* Bouncing dots */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="mt-16 flex gap-2"
      >
        {[...Array(5)].map((_, i) => (
          <motion.div
            key={i}
            animate={{ y: [0, -8, 0] }}
            transition={{ delay: i * 0.1, duration: 1.2, repeat: Infinity, ease: "easeInOut" }}
            className="w-2 h-2 rounded-full bg-[#6F93A1]/30"
          />
        ))}
      </motion.div>
    </div>
  );
}
