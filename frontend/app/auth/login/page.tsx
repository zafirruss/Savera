"use client";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Mail, Lock, Smartphone } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { authService } from "@/services/auth.service";
import { useAuthStore } from "@/store/authStore";
import toast from "react-hot-toast";

type Mode = "email" | "phone";

export default function LoginPage() {
  const router = useRouter();
  const { setAuth, isAuthenticated, user, _hasHydrated } = useAuthStore();
  const [mode, setMode]       = useState<Mode>("email");

  // Redirect jika sudah login
  useEffect(() => {
    if (!_hasHydrated) return;
    if (isAuthenticated && user) {
      if (!user.isOnboarded) router.replace("/onboarding");
      else if (user.role === "PARENT") router.replace("/parent");
      else if (user.role === "ADMIN") router.replace("/admin");
      else router.replace("/dashboard");
    }
  }, [isAuthenticated, user]);
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [form, setForm] = useState({ email: "", password: "", phone: "", otp: "" });

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault(); setLoading(true);
    try {
      const res = await authService.login({ email: form.email, password: form.password });
      const { user, accessToken, refreshToken } = res.data.data;
      setAuth(user, accessToken, refreshToken);
      toast.success(`Selamat datang, ${user.name}!`);
      if (!user.isOnboarded) router.push("/onboarding");
      else if (user.role === "PARENT") router.push("/parent");
      else router.push("/dashboard");
    } catch (err: any) { toast.error(err.response?.data?.message || err.userMessage || "Login gagal"); }
    finally { setLoading(false); }
  };

  const handleSendOtp = async () => {
    if (!form.phone) { toast.error("Masukkan nomor telepon"); return; }
    setLoading(true);
    try {
      const res = await authService.sendOtp(form.phone);
      setOtpSent(true);
      toast.success("OTP berhasil dikirim!");
      if (process.env.NODE_ENV === "development" && res.data.data?.otp) toast(`Dev OTP: ${res.data.data.otp}`, { icon: "🔑", duration: 10000 });
    } catch (err: any) { toast.error(err.response?.data?.message || "Gagal mengirim OTP"); }
    finally { setLoading(false); }
  };

  const handleOtpLogin = async (e: React.FormEvent) => {
    e.preventDefault(); setLoading(true);
    try {
      const res = await authService.verifyOtp(form.phone, form.otp);
      const { user, accessToken, refreshToken } = res.data.data;
      setAuth(user, accessToken, refreshToken);
      toast.success(`Selamat datang, ${user.name}!`);
      if (!user.isOnboarded) router.push("/onboarding");
      else router.push("/dashboard");
    } catch (err: any) { toast.error(err.response?.data?.message || "OTP tidak valid"); }
    finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-[#F9FAFB] flex flex-col items-center justify-center px-4 py-10">
      {/* Logo */}
      <Link href="/" className="flex items-center gap-2.5 mb-8">
        <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-[#6F93A1] to-[#4A7B8C] flex items-center justify-center font-bold text-white text-sm shadow-md">S</div>
        <span className="text-xl font-bold text-[#111827]">SAVERA</span>
      </Link>

      {/* Compact card — matches mockup "Login & Register" section exactly */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-[360px] bg-white rounded-3xl border border-[#e2ecf0] shadow-card-lg p-7">

        <h1 className="text-xl font-bold text-[#111827] text-center mb-1">Masuk</h1>
        <p className="text-xs text-[#9ca3af] text-center mb-6">Masuk ke akun SAVERA Anda</p>

        {/* Mode toggle */}
        <div className="flex bg-[#f0f6f8] rounded-xl p-1 mb-5 gap-1">
          {(["email", "phone"] as Mode[]).map((m) => (
            <button key={m} onClick={() => { setMode(m); setOtpSent(false); }}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold transition-all ${
                mode === m ? "bg-white text-[#111827] shadow-sm" : "text-[#9ca3af]"
              }`}>
              {m === "email" ? <Mail className="w-3.5 h-3.5" /> : <Smartphone className="w-3.5 h-3.5" />}
              {m === "email" ? "Email" : "Telepon"}
            </button>
          ))}
        </div>

        {mode === "email" ? (
          <form onSubmit={handleEmailLogin} className="space-y-3.5">
            <Input placeholder="Email gmail.com" type="email" value={form.email}
              onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
              leftIcon={<Mail className="w-4 h-4" />} autoComplete="email" required />
            <Input placeholder="Password" type={showPass ? "text" : "password"} value={form.password}
              onChange={e => setForm(p => ({ ...p, password: e.target.value }))}
              leftIcon={<Lock className="w-4 h-4" />} autoComplete="current-password"
              rightIcon={<button type="button" onClick={() => setShowPass(p => !p)} className="text-[#9ca3af] hover:text-[#6F93A1]">{showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}</button>}
              required />
            <Button type="submit" loading={loading} className="w-full h-11 rounded-2xl">Masuk</Button>
            <div className="text-right">
              <Link href="/auth/forgot-password" className="text-xs text-[#6F93A1] hover:text-[#4A7B8C] transition-colors">
                Lupa password?
              </Link>
            </div>
          </form>
        ) : (
          <div className="space-y-3.5">
            <Input placeholder="+62 812 3456 7890" type="tel" value={form.phone}
              onChange={e => setForm(p => ({ ...p, phone: e.target.value }))} leftIcon={<Smartphone className="w-4 h-4" />} />
            {!otpSent ? (
              <Button onClick={handleSendOtp} loading={loading} className="w-full h-11 rounded-2xl">Kirim OTP</Button>
            ) : (
              <form onSubmit={handleOtpLogin} className="space-y-3.5">
                <Input placeholder="123456" maxLength={6} value={form.otp} onChange={e => setForm(p => ({ ...p, otp: e.target.value }))} />
                <Button type="submit" loading={loading} className="w-full h-11 rounded-2xl">Verifikasi & Masuk</Button>
                <button onClick={handleSendOtp} type="button" className="w-full text-xs text-[#6F93A1] hover:text-[#4A7B8C]">Kirim ulang OTP</button>
              </form>
            )}
          </div>
        )}

        <div className="my-4 flex items-center gap-3">
          <div className="flex-1 h-px bg-[#e2ecf0]" />
          <span className="text-[10px] text-[#9ca3af]">or</span>
          <div className="flex-1 h-px bg-[#e2ecf0]" />
        </div>

        <button
          onClick={() => toast("Google OAuth perlu konfigurasi GOOGLE_CLIENT_ID di .env", { icon: "ℹ️" })}
          className="w-full flex items-center justify-center gap-2 py-2.5 rounded-2xl border border-[#e2ecf0] text-xs font-semibold text-[#374151] hover:border-[#6F93A1] hover:bg-[#f0f6f8] transition-all">
          <svg className="w-4 h-4" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
          Google Sign In
        </button>
      </motion.div>

      <p className="text-xs text-[#9ca3af] mt-5">
        Belum punya akun? <Link href="/auth/register" className="text-[#6F93A1] font-semibold hover:text-[#4A7B8C]">Daftar di sini</Link>
      </p>
    </div>
  );
}
