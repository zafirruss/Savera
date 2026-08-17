"use client";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { notificationService } from "@/services/notification.service";
import { useTranslation } from "@/lib/i18n";
import { useAuthStore } from "@/store/authStore";
import { Button } from "@/components/ui/Button";
import {
  Bell, CheckCheck, AlertTriangle, TrendingDown, Trophy,
  AlertCircle, BarChart2, Users, CheckCircle, XCircle, type LucideIcon,
} from "lucide-react";
import toast from "react-hot-toast";
import axios from "axios";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

const notifIconMap: Record<string, { icon: LucideIcon; color: string; bg: string }> = {
  BUDGET_WARNING:      { icon: AlertTriangle, color: "text-amber-500",  bg: "bg-amber-50 dark:bg-amber-900/20"   },
  BALANCE_LOW:         { icon: TrendingDown,  color: "text-[#FF1717]",  bg: "bg-red-50 dark:bg-red-900/20"       },
  SAVING_GOAL_REACHED: { icon: Trophy,        color: "text-amber-500",  bg: "bg-amber-50 dark:bg-amber-900/20"   },
  UNUSUAL_EXPENSE:     { icon: AlertCircle,   color: "text-[#FF1717]",  bg: "bg-red-50 dark:bg-red-900/20"       },
  DAILY_SUMMARY:       { icon: BarChart2,     color: "text-[#6F93A1]",  bg: "bg-[#f0f6f8] dark:bg-[#1e2a3a]"   },
  PARENT_ALERT:        { icon: Users,         color: "text-[#4A7B8C]",  bg: "bg-[#f0f6f8] dark:bg-[#1e2a3a]"   },
  LINK_REQUEST:        { icon: Users,         color: "text-[#6F93A1]",  bg: "bg-[#f0f6f8] dark:bg-[#1e2a3a]"   },
  LINK_APPROVED:       { icon: CheckCircle,   color: "text-emerald-500", bg: "bg-emerald-50 dark:bg-emerald-900/20" },
  LINK_REJECTED:       { icon: XCircle,       color: "text-[#FF1717]",  bg: "bg-red-50 dark:bg-red-900/20"      },
};

export default function NotificationsPage() {
  const { t } = useTranslation();
  const { user } = useAuthStore();
  useEffect(() => { document.title = `${t.notifications.title} | SAVERA`; }, [t]);

  const [data, setData]         = useState<any>({ notifications: [], unreadCount: 0 });
  const [loading, setLoading]   = useState(true);
  const [linkRequests, setLinkRequests] = useState<any[]>([]);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const fetchData = () => {
    setLoading(true);
    notificationService.getAll({ limit: 50 }).then((r: any) => setData(r.data.data)).finally(() => setLoading(false));
  };

  const fetchLinkRequests = async () => {
    if (user?.role !== "STUDENT") return;
    const token = localStorage.getItem("savera_access_token");
    try {
      const res = await axios.get(`${API}/student/parent-requests`, { headers: { Authorization: `Bearer ${token}` } });
      setLinkRequests(res.data.data?.filter((r: any) => r.status === "PENDING") || []);
    } catch {}
  };

  useEffect(() => {
    fetchData();
    fetchLinkRequests();
  }, []);

  const handleMarkAll = async () => {
    await notificationService.markAllAsRead();
    toast.success(t.notifications.markAllRead);
    fetchData();
  };

  const handleApprove = async (requestId: string) => {
    setActionLoading(requestId + "-approve");
    try {
      const token = localStorage.getItem("savera_access_token");
      await axios.post(`${API}/student/parent-requests/${requestId}/approve`, {}, { headers: { Authorization: `Bearer ${token}` } });
      toast.success(t.notifications.approveSuccess);
      fetchLinkRequests();
      fetchData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Gagal menyetujui");
    } finally {
      setActionLoading(null);
    }
  };

  const handleReject = async (requestId: string) => {
    setActionLoading(requestId + "-reject");
    try {
      const token = localStorage.getItem("savera_access_token");
      await axios.post(`${API}/student/parent-requests/${requestId}/reject`, {}, { headers: { Authorization: `Bearer ${token}` } });
      toast.success(t.notifications.rejectSuccess);
      fetchLinkRequests();
      fetchData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Gagal menolak");
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-5 max-w-2xl animate-fade-in">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-[#111827] dark:text-slate-100">{t.notifications.title}</h1>
            {data.unreadCount > 0 && <p className="text-sm text-[#6F93A1] font-medium">{data.unreadCount} belum dibaca</p>}
          </div>
          {data.unreadCount > 0 && (
            <button onClick={handleMarkAll}
              className="flex items-center gap-1.5 text-xs font-semibold text-[#374151] dark:text-slate-300 border border-[#e2ecf0] dark:border-[#2a3a4e] bg-white dark:bg-[#16202e] px-3 py-2 rounded-xl hover:bg-[#f0f6f8] transition-colors">
              <CheckCheck className="w-3.5 h-3.5" /> {t.notifications.markAllRead}
            </button>
          )}
        </div>

        {/* Pending Parent Link Requests */}
        {linkRequests.length > 0 && (
          <div className="space-y-2">
            <p className="text-xs font-bold text-[#9ca3af] uppercase tracking-wide">{t.notifications.parentRequest}</p>
            {linkRequests.map((req: any) => (
              <motion.div key={req.id} initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }}
                className="rounded-2xl p-4 border border-[#6F93A1]/30 bg-[#f0f6f8] dark:bg-[#1e2a3a]">
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-2xl bg-[#6F93A1]/10 flex items-center justify-center flex-shrink-0">
                    <Users className="w-4 h-4 text-[#6F93A1]" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm text-[#6F93A1]">{t.notifications.parentRequest}</p>
                    <p className="text-sm text-[#6b7280] dark:text-slate-400 mt-0.5">
                      {t.notifications.parentRequestDesc(req.parent?.user?.name || "Seseorang")}
                    </p>
                    {req.message && <p className="text-xs text-[#9ca3af] mt-1 italic">"{req.message}"</p>}
                    <div className="flex gap-2 mt-3">
                      <Button size="sm" onClick={() => handleApprove(req.id)} loading={actionLoading === req.id + "-approve"}
                        className="bg-emerald-500 hover:bg-emerald-600 rounded-xl text-xs px-4">
                        <CheckCircle className="w-3.5 h-3.5 mr-1" /> {t.common.approve}
                      </Button>
                      <Button size="sm" variant="danger" onClick={() => handleReject(req.id)} loading={actionLoading === req.id + "-reject"}
                        className="rounded-xl text-xs px-4">
                        <XCircle className="w-3.5 h-3.5 mr-1" /> {t.common.reject}
                      </Button>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {loading ? (
          <div className="flex justify-center py-16"><div className="w-8 h-8 border-2 border-[#6F93A1] border-t-transparent rounded-full animate-spin" /></div>
        ) : data.notifications.length === 0 && linkRequests.length === 0 ? (
          <div className="text-center py-20 bg-white dark:bg-[#16202e] rounded-3xl border border-[#e2ecf0] dark:border-[#2a3a4e] shadow-card">
            <Bell className="w-14 h-14 mx-auto mb-4 text-[#9ca3af] dark:text-slate-500 opacity-40" />
            <h3 className="text-base font-bold text-[#374151] dark:text-slate-300">{t.notifications.empty}</h3>
          </div>
        ) : (
          <div className="space-y-2">
            {data.notifications.map((n: any, i: number) => {
              const notifInfo = notifIconMap[n.type] || { icon: Bell, color: "text-[#6F93A1]", bg: "bg-[#f0f6f8]" };
              const NotifIcon = notifInfo.icon;
              return (
                <motion.div key={n.id} initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
                  className={`rounded-2xl p-4 border ${
                    n.isRead ? "bg-white dark:bg-[#16202e] border-[#e2ecf0] dark:border-[#2a3a4e]" : "bg-[#f0f6f8] dark:bg-[#1e2a3a] border-[#daeaf0] dark:border-[#2a3a4e]"
                  }`}>
                  <div className="flex items-start gap-3">
                    <div className={`w-9 h-9 rounded-2xl ${notifInfo.bg} flex items-center justify-center flex-shrink-0`}>
                      <NotifIcon className={`${notifInfo.color}`} style={{ width: 18, height: 18 }} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className={`font-semibold text-sm ${n.isRead ? "text-[#374151] dark:text-slate-300" : "text-[#6F93A1]"}`}>{n.title}</p>
                      <p className="text-sm text-[#6b7280] dark:text-slate-400 mt-0.5 leading-relaxed">{n.message}</p>
                      <p className="text-xs text-[#9ca3af] dark:text-slate-500 mt-1.5">
                        {new Date(n.createdAt).toLocaleDateString("id-ID", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
                      </p>
                    </div>
                    {!n.isRead && <div className="w-2 h-2 rounded-full bg-[#6F93A1] mt-1 flex-shrink-0" />}
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
