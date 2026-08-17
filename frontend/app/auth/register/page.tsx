"use client";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { User, Mail, Lock, Eye, EyeOff, Check } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import PasswordStrength from "@/components/ui/PasswordStrength";
import { authService } from "@/services/auth.service";
import { useAuthStore } from "@/store/authStore";
import { useTranslation } from "@/lib/i18n";
import toast from "react-hot-toast";

export default function RegisterPage() {
  const router = useRouter();
  const { t } = useTranslation();
  const { setAuth, isAuthenticated, user, _hasHydrated } = useAuthStore();

  useEffect(() => {
    if (!_hasHydrated) return;
    if (isAuthenticated && user) {
      if (!user.isOnboarded) router.replace("/onboarding");
      else if (user.role === "PARENT") router.replace("/parent");
      else router.replace("/dashboard");
    }
  }, [isAuthenticated, user]);

  const [loading, setLoading]       = useState(false);
  const [showPass, setShowPass]     = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [role, setRole]             = useState<"STUDENT" | "PARENT">("STUDENT");
  const [form, setForm] = useState({
    name: "", email: "", password: "", confirmPassword: "",
  });

  const update = (f: string, v: string) => setForm(p => ({ ...p, [f]: v }));
  const passwordMatch = form.confirmPassword ? form.password === form.confirmPassword : true;

  const validate = () => {
    if (!form.name.trim())                        { toast.error("Nama wajib diisi"); return false; }
    if (!form.email.includes("@"))                { toast.error("Email tidak valid"); return false; }
    if (form.password.length < 8)                 { toast.error("Password minimal 8 karakter"); return false; }
    if (form.password !== form.confirmPassword)   { toast.error("Konfirmasi password tidak cocok"); return false; }
    return true;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      const res = await authService.register({ ...form, role });
      const { user, accessToken, refreshToken } = res.data.data;
      setAuth(user, accessToken, refreshToken);
      toast.success("Akun berhasil dibuat! Selamat datang 🎉");
      router.push("/onboarding");
    } catch (err: any) {
      toast.error(err.response?.data?.message || t.auth.registerFailed);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F9FAFB] dark:bg-[#0f1723] flex flex-col items-center justify-center px-4 py-10">
      {/* Logo */}
      <Link href="/" className="flex items-center gap-2.5 mb-8">
        <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-[#6F93A1] to-[#4A7B8C] flex items-center justify-center font-bold text-white text-sm shadow-md">S</div>
        <span className="text-xl font-bold text-[#111827] dark:text-slate-100">SAVERA</span>
      </Link>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-[360px] bg-white dark:bg-[#16202e] rounded-3xl border border-[#e2ecf0] dark:border-[#2a3a4e] shadow-card-lg p-7"
      >
        <h1 className="text-xl font-bold text-[#111827] dark:text-slate-100 text-center mb-1">Buat Akun</h1>
        <p className="text-xs text-[#9ca3af] text-center mb-6">Daftar gratis, mulai kelola keuanganmu</p>

        {/* Role toggle */}
        <div className="flex bg-[#f0f6f8] dark:bg-[#1e2a3a] rounded-2xl p-1 mb-5 gap-1">
          {(["STUDENT", "PARENT"] as const).map(r => (
            <button
              key={r}
              onClick={() => setRole(r)}
              className={`flex-1 py-1.5 rounded-xl text-xs font-semibold transition-all duration-200 ${
                role === r
                  ? "bg-white dark:bg-[#16202e] text-[#6F93A1] shadow-sm"
                  : "text-[#9ca3af] hover:text-[#6F93A1]"
              }`}
            >
              {r === "STUDENT" ? "🎓 Mahasiswa" : "👨‍👩‍👧 Orang Tua"}
            </button>
          ))}
        </div>

        {/* Fields */}
        <div className="space-y-3">
          <Input
            placeholder="Nama lengkap"
            value={form.name}
            onChange={e => update("name", e.target.value)}
            leftIcon={<User className="w-4 h-4" />}
            autoComplete="name"
          />
          <Input
            placeholder="Email"
            type="email"
            value={form.email}
            onChange={e => update("email", e.target.value)}
            leftIcon={<Mail className="w-4 h-4" />}
            autoComplete="email"
          />
          <div>
            <Input
              placeholder="Password (min. 8 karakter)"
              type={showPass ? "text" : "password"}
              value={form.password}
              onChange={e => update("password", e.target.value)}
              leftIcon={<Lock className="w-4 h-4" />}
              autoComplete="new-password"
              rightIcon={
                <button type="button" onClick={() => setShowPass(p => !p)} className="text-[#9ca3af] hover:text-[#6F93A1]">
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              }
            />
            <PasswordStrength password={form.password} />
          </div>
          <div>
            <Input
              placeholder="Konfirmasi password"
              type={showConfirm ? "text" : "password"}
              value={form.confirmPassword}
              onChange={e => update("confirmPassword", e.target.value)}
              leftIcon={<Lock className="w-4 h-4" />}
              autoComplete="new-password"
              rightIcon={
                <button type="button" onClick={() => setShowConfirm(p => !p)} className="text-[#9ca3af] hover:text-[#6F93A1]">
                  {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              }
              error={form.confirmPassword && !passwordMatch ? "Password tidak cocok" : ""}
            />
            <AnimatePresence>
              {form.confirmPassword && passwordMatch && (
                <motion.p
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="text-[10px] text-emerald-600 mt-1 flex items-center gap-1"
                >
                  <Check className="w-3 h-3" /> Password cocok
                </motion.p>
              )}
            </AnimatePresence>
          </div>
        </div>

        <Button
          onClick={handleSubmit}
          loading={loading}
          className="w-full h-11 rounded-2xl mt-5"
        >
          Buat Akun
        </Button>

        <p className="text-[10px] text-[#9ca3af] text-center mt-3 leading-relaxed">
          Dengan mendaftar, kamu menyetujui{" "}
          <span className="text-[#6F93A1]">Syarat & Ketentuan</span> SAVERA
        </p>
      </motion.div>

      <p className="text-xs text-[#9ca3af] mt-5">
        Sudah punya akun?{" "}
        <Link href="/auth/login" className="text-[#6F93A1] font-semibold hover:text-[#4A7B8C]">
          Masuk
        </Link>
      </p>
    </div>
  );
}
