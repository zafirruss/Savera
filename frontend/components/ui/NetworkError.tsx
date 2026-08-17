"use client";
import { motion } from "framer-motion";
import { Button } from "./Button";
import { WifiOff, RefreshCw } from "lucide-react";

export function NetworkError({ message = "Tidak dapat terhubung ke server. Periksa koneksi internetmu.", onRetry }: { message?: string; onRetry?: () => void }) {
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center py-16 text-center px-4">
      <div className="w-16 h-16 rounded-3xl bg-[#f0f6f8] flex items-center justify-center mb-4">
        <WifiOff className="w-8 h-8 text-[#9ca3af]" />
      </div>
      <h3 className="font-bold text-lg text-[#374151] mb-2">Koneksi Bermasalah</h3>
      <p className="text-[#9ca3af] text-sm max-w-xs mb-5">{message}</p>
      {onRetry && <Button onClick={onRetry} variant="outline" className="flex items-center gap-2 rounded-2xl"><RefreshCw className="w-4 h-4" /> Coba Lagi</Button>}
    </motion.div>
  );
}
