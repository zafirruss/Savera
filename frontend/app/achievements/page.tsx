"use client";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import DashboardLayout from "@/components/layout/DashboardLayout";
import api from "@/services/api";
import toast from "react-hot-toast";
import { Crown, Lock, Trophy, Award } from "lucide-react";
import { useAuthStore } from "@/store/authStore";

interface AchievementItem {
  name: string; description: string; icon: string;
  unlocked: boolean; unlockedAt: string | null;
}

export default function AchievementsPage() {
  useEffect(() => { document.title = "Achievement | SAVERA"; }, []);
  const [data, setData] = useState<{ achievements: AchievementItem[]; earned: number; total: number; newlyUnlocked: any[] } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  useEffect(() => {
    if (!isAuthenticated) { setLoading(false); return; }
    api.get("/achievements")
      .then(r => {
        setData(r.data.data);
        if (r.data.data.newlyUnlocked?.length > 0) {
          r.data.data.newlyUnlocked.forEach((a: any) => toast.success(`Achievement baru: ${a.name} ${a.icon}`, { duration: 5000 }));
        }
      })
      .catch(() => { toast.error("Gagal memuat achievement"); setError(true); })
      .finally(() => setLoading(false));
  }, [isAuthenticated]);

  const pct = data ? Math.round((data.earned / data.total) * 100) : 0;

  return (
    <DashboardLayout>
      <div className="space-y-5 max-w-3xl animate-fade-in">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-xl font-bold text-[#111827] dark:text-slate-100">Achievement</h1>
            <p className="text-sm text-[#9ca3af] dark:text-slate-500">
              {data ? `${data.earned} dari ${data.total} achievement terbuka` : "Memuat..."}
            </p>
          </div>
          {data && (
            <div className="text-right">
              <p className="text-3xl font-bold text-amber-500">{data.earned}/{data.total}</p>
              <p className="text-xs text-[#9ca3af] dark:text-slate-500">Terkumpul</p>
            </div>
          )}
        </div>

        {/* Progress */}
        {data && (
          <div className="bg-white dark:bg-[#16202e] rounded-3xl border border-[#e2ecf0] dark:border-[#2a3a4e] p-5 shadow-card">
            <div className="flex items-center justify-between text-sm mb-2.5">
              <span className="font-semibold text-[#374151] dark:text-slate-300">Progress Total</span>
              <span className="font-bold text-amber-500">{pct}%</span>
            </div>
            <div className="h-3 bg-[#f0f6f8] dark:bg-[#1e2a3a] rounded-full overflow-hidden">
              <motion.div initial={{ width: 0 }} animate={{ width: `${pct}%` }}
                transition={{ duration: 0.9, ease: "easeOut" }}
                className="h-full rounded-full bg-gradient-to-r from-amber-400 to-amber-500" />
            </div>
            <p className="text-xs text-[#9ca3af] dark:text-slate-500 mt-2">{data.earned} terbuka · {data.total - data.earned} tersisa</p>
          </div>
        )}

        {loading ? (
          <div className="flex justify-center py-16">
            <div className="w-8 h-8 border-2 border-amber-400 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {data?.achievements.map((ach, i) => (
              <motion.div key={ach.name}
                initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
                className={`rounded-3xl border p-5 transition-all ${
                  ach.unlocked
                    ? "bg-white dark:bg-[#16202e] border-amber-200 shadow-card"
                    : "bg-[#f9fafb] dark:bg-[#1a2433] border-[#e2ecf0] dark:border-[#2a3a4e] opacity-55 grayscale"
                }`}>
                <div className="flex items-start gap-4">
                  <div className={`w-14 h-14 rounded-3xl flex items-center justify-center text-3xl flex-shrink-0 ${
                    ach.unlocked ? "bg-amber-50" : "bg-[#f0f6f8] dark:bg-[#1e2a3a]"
                  }`}>
                    {ach.unlocked
                      ? <span className="text-3xl leading-none">{ach.icon}</span>
                      : <Lock className="w-6 h-6 text-[#9ca3af]" />
                    }
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={`font-bold text-sm ${ach.unlocked ? "text-[#111827] dark:text-slate-100" : "text-[#9ca3af] dark:text-slate-500"}`}>{ach.name}</p>
                    <p className="text-xs text-[#9ca3af] dark:text-slate-500 mt-0.5 leading-relaxed">{ach.description}</p>
                    {ach.unlocked && ach.unlockedAt && (
                      <p className="text-[10px] text-amber-500 font-semibold mt-1.5">
                        ✓ Dibuka {new Date(ach.unlockedAt).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}
                      </p>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {data?.earned === data?.total && (data?.total || 0) > 0 && (
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
            className="rounded-3xl bg-gradient-to-br from-amber-50 to-yellow-50 border border-amber-200 p-8 text-center">
          <div className="flex justify-center mb-3">
            <div className="w-16 h-16 rounded-full bg-amber-100 flex items-center justify-center">
              <Crown className="w-8 h-8 text-amber-500" />
            </div>
          </div>
            <p className="font-bold text-lg text-amber-600">Semua Achievement Terbuka!</p>
            <p className="text-sm text-amber-500 mt-1">Kamu adalah master keuangan SAVERA!</p>
          </motion.div>
        )}
      </div>
    </DashboardLayout>
  );
}
