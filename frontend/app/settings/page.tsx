"use client";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/Button";
import PasswordStrength from "@/components/ui/PasswordStrength";
import { useAuthStore } from "@/store/authStore";
import { userService } from "@/services/user.service";
import { walletService } from "@/services/wallet.service";
import { User, Lock, Wallet, Shield, Eye, EyeOff, Check, Copy, Hash } from "lucide-react";
import toast from "react-hot-toast";

type Tab = "profile" | "wallet" | "password" | "security";

const timezoneOptions = [
  { value: "Asia/Jakarta",  label: "WIB — Jakarta, Bandung, Surabaya (UTC+7)" },
  { value: "Asia/Makassar", label: "WITA — Makassar, Bali, Lombok (UTC+8)" },
  { value: "Asia/Jayapura", label: "WIT — Jayapura, Ambon (UTC+9)" },
];

const inputClass = "w-full h-11 bg-[#f0f6f8] dark:bg-[#1e2a3a] border border-[#e2ecf0] dark:border-[#2a3a4e] rounded-2xl px-4 text-sm text-[#374151] dark:text-slate-300 placeholder:text-[#9ca3af] dark:text-slate-500 outline-none focus:border-[#6F93A1] focus:ring-2 focus:ring-[#6F93A1]/20 transition-all";
const labelClass = "block text-xs font-semibold text-[#374151] dark:text-slate-300 mb-1.5";

export default function SettingsPage() {
  useEffect(() => { document.title = "Pengaturan | SAVERA"; }, []);
  const { user, updateUser } = useAuthStore();
  const [tab, setTab]       = useState<Tab>("profile");
  const [saving, setSaving] = useState(false);
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew]         = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [profileForm, setProfileForm] = useState({
    name: user?.name || "", phone: user?.phone || "",
    university: user?.university || "", city: user?.city || "",
    timezone: user?.timezone || "Asia/Jakarta",
  });
  const [walletForm, setWalletForm] = useState({ dailyBudget: "", monthlyBudget: "", monthlyAllowance: "" });
  const [passForm, setPassForm]     = useState({ currentPassword: "", newPassword: "", confirmPassword: "" });

  const passMatch = passForm.confirmPassword ? passForm.newPassword === passForm.confirmPassword : true;

  const studentCode = user?.student?.studentCode;

  const handleCopyCode = () => {
    if (!studentCode) return;
    navigator.clipboard.writeText(studentCode);
    toast.success("Kode berhasil disalin");
  };

  const handleProfileSave = async () => {
    if (!profileForm.name.trim()) { toast.error("Nama tidak boleh kosong"); return; }
    setSaving(true);
    try {
      const res = await userService.updateProfile(profileForm);
      updateUser(res.data.data);
      toast.success("Profil berhasil diperbarui");
    } catch (err: any) { toast.error(err.response?.data?.message || "Gagal memperbarui profil"); }
    finally { setSaving(false); }
  };

  const handleWalletSave = async () => {
    const data: any = {};
    if (walletForm.dailyBudget)      data.dailyBudget      = parseFloat(walletForm.dailyBudget);
    if (walletForm.monthlyBudget)    data.monthlyBudget    = parseFloat(walletForm.monthlyBudget);
    if (walletForm.monthlyAllowance) data.monthlyAllowance = parseFloat(walletForm.monthlyAllowance);
    if (!Object.keys(data).length) { toast.error("Isi minimal satu field"); return; }
    setSaving(true);
    try {
      await walletService.updateSettings(data);
      toast.success("Pengaturan wallet berhasil disimpan");
      setWalletForm({ dailyBudget: "", monthlyBudget: "", monthlyAllowance: "" });
    } catch (err: any) { toast.error(err.response?.data?.message || "Gagal menyimpan"); }
    finally { setSaving(false); }
  };

  const handlePasswordSave = async () => {
    if (!passForm.currentPassword || !passForm.newPassword) { toast.error("Semua field wajib diisi"); return; }
    if (passForm.newPassword.length < 8) { toast.error("Password baru minimal 8 karakter"); return; }
    if (!passMatch) { toast.error("Konfirmasi password tidak cocok"); return; }
    setSaving(true);
    try {
      await userService.changePassword({ currentPassword: passForm.currentPassword, newPassword: passForm.newPassword });
      toast.success("Password berhasil diubah");
      setPassForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
    } catch (err: any) { toast.error(err.response?.data?.message || "Gagal mengubah password"); }
    finally { setSaving(false); }
  };

  const tabs: { id: Tab; icon: any; label: string }[] = [
    { id: "profile",  icon: User,   label: "Profil"    },
    { id: "wallet",   icon: Wallet, label: "Wallet"    },
    { id: "password", icon: Lock,   label: "Password"  },
    { id: "security", icon: Shield, label: "Keamanan"  },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-5 max-w-2xl animate-fade-in">
        <div>
          <h1 className="text-xl font-bold text-[#111827] dark:text-slate-100">Pengaturan</h1>
          <p className="text-sm text-[#9ca3af] dark:text-slate-500">Kelola profil dan preferensi akun</p>
        </div>

        {/* Tab bar */}
        <div className="flex bg-[#f0f6f8] dark:bg-[#1e2a3a] p-1 rounded-2xl gap-1">
          {tabs.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                tab === t.id ? "bg-white dark:bg-[#16202e] text-[#111827] dark:text-slate-100 shadow-sm" : "text-[#9ca3af] dark:text-slate-500 hover:text-[#374151] dark:text-slate-300"
              }`}>
              <t.icon className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{t.label}</span>
            </button>
          ))}
        </div>

        {/* Profile tab */}
        {tab === "profile" && (
          <motion.div key="profile" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
            className="bg-white dark:bg-[#16202e] rounded-3xl border border-[#e2ecf0] dark:border-[#2a3a4e] p-6 shadow-card space-y-5">
            {/* Avatar */}
            <div className="flex items-center gap-4 pb-5 border-b border-[#f0f6f8]">
              <div className="w-16 h-16 rounded-3xl bg-gradient-to-br from-[#6F93A1] to-[#4A7B8C] flex items-center justify-center text-2xl font-bold text-white shadow-teal">
                {user?.name?.charAt(0).toUpperCase()}
              </div>
              <div>
                <p className="font-bold text-[#111827] dark:text-slate-100 text-base">{user?.name}</p>
                <p className="text-sm text-[#9ca3af] dark:text-slate-500">{user?.email}</p>
                <span className="inline-block mt-1 text-[10px] font-bold bg-[#f0f6f8] dark:bg-[#1e2a3a] text-[#6F93A1] border border-[#daeaf0] px-2.5 py-0.5 rounded-full">
                  {user?.role}
                </span>
              </div>
            </div>

            {/* Student ID Card — hanya tampil untuk role STUDENT */}
            {user?.role === "STUDENT" && studentCode && (
              <div className="flex items-center justify-between bg-gradient-to-br from-[#f0f6f8] to-[#e8f4f7] dark:from-[#1e2a3a] dark:to-[#162030] border border-[#daeaf0] dark:border-[#2a3a4e] rounded-2xl px-5 py-4">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-[#6F93A1]/15 flex items-center justify-center">
                    <Hash className="w-4 h-4 text-[#6F93A1]" />
                  </div>
                  <div>
                    <p className="text-xs text-[#9ca3af] dark:text-slate-500 font-medium">ID Mahasiswa SAVERA</p>
                    <p className="text-base font-bold text-[#111827] dark:text-slate-100 tracking-widest">{studentCode}</p>
                    <p className="text-[10px] text-[#9ca3af] dark:text-slate-500 mt-0.5">Bagikan kode ini ke orang tua untuk terhubung</p>
                  </div>
                </div>
                <button
                  onClick={handleCopyCode}
                  className="w-9 h-9 rounded-xl bg-white dark:bg-[#16202e] border border-[#e2ecf0] dark:border-[#2a3a4e] flex items-center justify-center text-[#6F93A1] hover:bg-[#daeaf0] dark:hover:bg-[#1e2a3a] transition-colors shadow-sm"
                  title="Salin kode"
                >
                  <Copy className="w-4 h-4" />
                </button>
              </div>
            )}

            <div className="space-y-4">
              <div><label className={labelClass}>Nama Lengkap</label><input className={inputClass} value={profileForm.name} onChange={e => setProfileForm(p => ({ ...p, name: e.target.value }))} /></div>
              <div><label className={labelClass}>Nomor HP</label><input className={inputClass} type="tel" placeholder="+6281234567890" value={profileForm.phone} pattern="[+\d\s\-()]*" onChange={e => setProfileForm(p => ({ ...p, phone: e.target.value }))} /></div>
              {user?.role === "STUDENT" && (
                <div><label className={labelClass}>Universitas</label><input className={inputClass} placeholder="Universitas Indonesia" value={profileForm.university} onChange={e => setProfileForm(p => ({ ...p, university: e.target.value }))} /></div>
              )}
              <div><label className={labelClass}>Kota</label><input className={inputClass} placeholder="Jakarta" value={profileForm.city} onChange={e => setProfileForm(p => ({ ...p, city: e.target.value }))} /></div>
              <div>
                <label className={labelClass}>Zona Waktu</label>
                <div className="relative">
                  <select className={`${inputClass} appearance-none pr-8 cursor-pointer`} value={profileForm.timezone} onChange={e => setProfileForm(p => ({ ...p, timezone: e.target.value }))}>
                    {timezoneOptions.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                  </select>
                </div>
              </div>
            </div>
            <Button onClick={handleProfileSave} loading={saving} className="w-full rounded-2xl h-11">Simpan Perubahan</Button>
          </motion.div>
        )}

        {/* Wallet tab */}
        {tab === "wallet" && (
          <motion.div key="wallet" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
            className="bg-white dark:bg-[#16202e] rounded-3xl border border-[#e2ecf0] dark:border-[#2a3a4e] p-6 shadow-card space-y-4">
            <div>
              <p className="font-bold text-[#111827] dark:text-slate-100 mb-1">Perbarui Pengaturan Wallet</p>
              <p className="text-xs text-[#9ca3af] dark:text-slate-500">Kosongkan field yang tidak ingin diubah</p>
            </div>
            <div><label className={labelClass}>Budget Harian Baru (Rp)</label><input className={inputClass} type="number" placeholder="Contoh: 80000" value={walletForm.dailyBudget} onChange={e => setWalletForm(p => ({ ...p, dailyBudget: e.target.value }))} /></div>
            <div><label className={labelClass}>Budget Bulanan Baru (Rp)</label><input className={inputClass} type="number" placeholder="Contoh: 2000000" value={walletForm.monthlyBudget} onChange={e => setWalletForm(p => ({ ...p, monthlyBudget: e.target.value }))} /></div>
            <div><label className={labelClass}>Uang Bulanan / Allowance (Rp)</label><input className={inputClass} type="number" placeholder="Contoh: 2500000" value={walletForm.monthlyAllowance} onChange={e => setWalletForm(p => ({ ...p, monthlyAllowance: e.target.value }))} /></div>
            <Button onClick={handleWalletSave} loading={saving} className="w-full rounded-2xl h-11">Simpan Pengaturan Wallet</Button>
          </motion.div>
        )}

        {/* Password tab */}
        {tab === "password" && (
          <motion.div key="password" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
            className="bg-white dark:bg-[#16202e] rounded-3xl border border-[#e2ecf0] dark:border-[#2a3a4e] p-6 shadow-card space-y-4">
            <p className="font-bold text-[#111827] dark:text-slate-100">Ubah Password</p>
            <div>
              <label className={labelClass}>Password Lama</label>
              <div className="relative">
                <input className={`${inputClass} pr-10`} type={showCurrent ? "text" : "password"} placeholder="Password lama" value={passForm.currentPassword} onChange={e => setPassForm(p => ({ ...p, currentPassword: e.target.value }))} />
                <button type="button" onClick={() => setShowCurrent(x => !x)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#9ca3af] dark:text-slate-500 hover:text-[#6F93A1]">
                  {showCurrent ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <div>
              <label className={labelClass}>Password Baru</label>
              <div className="relative">
                <input className={`${inputClass} pr-10`} type={showNew ? "text" : "password"} placeholder="Min. 8 karakter" value={passForm.newPassword} onChange={e => setPassForm(p => ({ ...p, newPassword: e.target.value }))} />
                <button type="button" onClick={() => setShowNew(x => !x)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#9ca3af] dark:text-slate-500 hover:text-[#6F93A1]">
                  {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <PasswordStrength password={passForm.newPassword} />
            </div>
            <div>
              <label className={labelClass}>Konfirmasi Password Baru</label>
              <div className="relative">
                <input className={`${inputClass} pr-10 ${passForm.confirmPassword && !passMatch ? "border-[#FF1717] focus:ring-[#FF1717]/20" : ""}`} type={showConfirm ? "text" : "password"} placeholder="Ulangi password baru" value={passForm.confirmPassword} onChange={e => setPassForm(p => ({ ...p, confirmPassword: e.target.value }))} />
                <button type="button" onClick={() => setShowConfirm(x => !x)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#9ca3af] dark:text-slate-500 hover:text-[#6F93A1]">
                  {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {passForm.confirmPassword && !passMatch && <p className="text-xs text-[#FF1717] mt-1.5">Password tidak cocok</p>}
              {passForm.confirmPassword && passMatch && passForm.newPassword && (
                <p className="text-xs text-emerald-600 mt-1.5 flex items-center gap-1"><Check className="w-3 h-3" /> Password cocok</p>
              )}
            </div>
            <Button onClick={handlePasswordSave} loading={saving} className="w-full rounded-2xl h-11">Ubah Password</Button>
          </motion.div>
        )}

        {/* Security tab */}
        {tab === "security" && (
          <motion.div key="security" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
            className="bg-white dark:bg-[#16202e] rounded-3xl border border-[#e2ecf0] dark:border-[#2a3a4e] p-6 shadow-card space-y-4">
            <p className="font-bold text-[#111827] dark:text-slate-100">Keamanan Akun</p>
            <div className="space-y-3">
              {[
                { label: "Email Terverifikasi",    value: user?.isEmailVerified ? "Terverifikasi" : "Belum terverifikasi", ok: user?.isEmailVerified },
                { label: "Nomor HP Terverifikasi", value: user?.isPhoneVerified ? "Terverifikasi" : "Belum terverifikasi", ok: user?.isPhoneVerified },
                { label: "Autentikasi Dua Faktor", value: "Segera hadir", ok: false },
              ].map(item => (
                <div key={item.label} className="flex items-center justify-between p-4 rounded-2xl bg-[#f0f6f8] dark:bg-[#1e2a3a]">
                  <p className="text-sm font-medium text-[#374151] dark:text-slate-300">{item.label}</p>
                  <p className={`text-sm font-semibold ${item.ok ? "text-emerald-600" : "text-[#9ca3af] dark:text-slate-500"}`}>{item.value}</p>
                </div>
              ))}
            </div>
            <div className="p-4 rounded-2xl bg-gradient-to-br from-[#f0f6f8] to-[#e8f4f7] border border-[#daeaf0]">
              <p className="text-xs font-semibold text-[#6F93A1] mb-1">Tips Keamanan</p>
              <p className="text-xs text-[#4A7B8C] leading-relaxed">Gunakan password yang kuat dan unik. Jangan bagikan akses SAVERA ke orang lain.</p>
            </div>
          </motion.div>
        )}
      </div>
    </DashboardLayout>
  );
}
