"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { Mail, ArrowLeft, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import api from "@/services/api";
import toast from "react-hot-toast";

export default function ForgotPasswordPage() {
  const [email, setEmail]     = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent]       = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.includes("@")) { toast.error("Masukkan email yang valid"); return; }
    setLoading(true);
    try {
      await api.post("/auth/forgot-password", { email });
    } catch { /* always show success to prevent email enumeration */ }
    finally { setLoading(false); setSent(true); }
  };

  return (
    <div className="min-h-screen bg-[#F9FAFB] flex flex-col items-center justify-center px-4 py-10">
      <Link href="/auth/login" className="flex items-center gap-2.5 mb-8">
        <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-[#6F93A1] to-[#4A7B8C] flex items-center justify-center font-bold text-white text-sm shadow-md">S</div>
        <span className="text-xl font-bold text-[#111827]">SAVERA</span>
      </Link>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-[360px] bg-white rounded-3xl border border-[#e2ecf0] shadow-card-lg p-7">
        <AnimatePresence mode="wait">
          {!sent ? (
            <motion.div key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <div className="text-center mb-6">
                <div className="w-14 h-14 rounded-3xl bg-[#f0f6f8] flex items-center justify-center mx-auto mb-4">
                  <Mail className="w-7 h-7 text-[#6F93A1]" />
                </div>
                <h1 className="text-xl font-bold text-[#111827] mb-1">Lupa Password?</h1>
                <p className="text-xs text-[#9ca3af]">Masukkan email dan kami kirimkan link reset password.</p>
              </div>
              <form onSubmit={handleSubmit} className="space-y-4">
                <Input label="Email" type="email" placeholder="nama@email.com" value={email}
                  onChange={e => setEmail(e.target.value)} leftIcon={<Mail className="w-4 h-4" />}
                  autoComplete="email" required />
                <Button type="submit" loading={loading} className="w-full h-11 rounded-2xl">Kirim Link Reset</Button>
              </form>
            </motion.div>
          ) : (
            <motion.div key="success" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="text-center py-4">
              <div className="w-16 h-16 rounded-3xl bg-emerald-50 flex items-center justify-center mx-auto mb-5">
                <CheckCircle className="w-8 h-8 text-emerald-600" />
              </div>
              <h2 className="text-lg font-bold text-[#111827] mb-2">Email Terkirim!</h2>
              <p className="text-sm text-[#9ca3af] mb-6 leading-relaxed">
                Kami sudah mengirimkan link reset ke <span className="font-semibold text-[#374151]">{email}</span>. Cek inbox atau folder spam.
              </p>
              <Button onClick={() => setSent(false)} variant="outline" className="w-full rounded-2xl">Kirim Ulang</Button>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      <Link href="/auth/login" className="flex items-center gap-1.5 text-sm text-[#9ca3af] hover:text-[#6F93A1] transition-colors mt-5">
        <ArrowLeft className="w-4 h-4" /> Kembali ke Halaman Masuk
      </Link>
    </div>
  );
}
