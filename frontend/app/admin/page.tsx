"use client";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { StatCard } from "@/components/ui/StatCard";
import api from "@/services/api";
import { Users, GraduationCap, UserCheck, ArrowUpDown } from "lucide-react";

export default function AdminPage() {
  useEffect(() => { document.title = "Admin Panel | SAVERA"; }, []);
  const [stats, setStats] = useState<any>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get("/admin/stats"), api.get("/admin/users?limit=20")])
      .then(([s, u]) => { setStats(s.data.data); setUsers(u.data.data.users); })
      .finally(() => setLoading(false));
  }, []);

  const roleBadge = (role: string) => {
    const cfg: Record<string, string> = {
      ADMIN:  "bg-red-50 text-[#FF1717] border border-red-200",
      PARENT: "bg-purple-50 text-purple-600 border border-purple-200",
      STUDENT:"bg-[#f0f6f8] dark:bg-[#1e2a3a] text-[#6F93A1] border border-[#daeaf0]",
    };
    const label: Record<string,string> = { ADMIN: "Admin", PARENT: "Orang Tua", STUDENT: "Mahasiswa" };
    return <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${cfg[role]}`}>{label[role]}</span>;
  };

  return (
    <DashboardLayout>
      <div className="space-y-5 max-w-5xl animate-fade-in">
        <div><h1 className="text-xl font-bold text-[#111827] dark:text-slate-100">Admin Panel</h1><p className="text-sm text-[#9ca3af] dark:text-slate-500">SAVERA System Dashboard</p></div>

        {loading ? (
          <div className="flex justify-center py-16"><div className="w-8 h-8 border-2 border-[#6F93A1] border-t-transparent rounded-full animate-spin" /></div>
        ) : (
          <>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <StatCard title="Total Pengguna" value={String(stats?.totalUsers || 0)}       icon={Users}         iconColor="text-[#6F93A1]"  iconBg="bg-[#f0f6f8] dark:bg-[#1e2a3a]" delay={0}   />
              <StatCard title="Mahasiswa"      value={String(stats?.totalStudents || 0)}    icon={GraduationCap} iconColor="text-emerald-600" iconBg="bg-emerald-50" delay={0.1} />
              <StatCard title="Orang Tua"      value={String(stats?.totalParents || 0)}     icon={UserCheck}     iconColor="text-purple-600" iconBg="bg-purple-50"  delay={0.2} />
              <StatCard title="Total Transaksi" value={String(stats?.totalTransactions || 0)} icon={ArrowUpDown} iconColor="text-amber-500"  iconBg="bg-amber-50"  delay={0.3} />
            </div>

            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
              className="bg-white dark:bg-[#16202e] rounded-3xl border border-[#e2ecf0] dark:border-[#2a3a4e] shadow-card overflow-hidden">
              <div className="px-5 py-4 border-b border-[#f0f6f8]"><h3 className="font-bold text-[#111827] dark:text-slate-100">Pengguna Terbaru</h3></div>
              <div className="divide-y divide-[#f9fafb] dark:divide-[#2a3a4e]">
                {users.map((u, i) => (
                  <motion.div key={u.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }}
                    className="flex items-center gap-4 px-5 py-3.5">
                    <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-[#6F93A1] to-[#4A7B8C] flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                      {u.name?.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0"><p className="font-semibold text-sm text-[#374151] dark:text-slate-300 truncate">{u.name}</p><p className="text-xs text-[#9ca3af] dark:text-slate-500">{u.email}</p></div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      {roleBadge(u.role)}
                      <span className="text-xs text-[#9ca3af] dark:text-slate-500 hidden sm:block">{new Date(u.createdAt).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}</span>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
