"use client";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import DashboardLayout from "@/components/layout/DashboardLayout";
import FinancialStatusBadge from "@/components/dashboard/FinancialStatusBadge";
import { parentService } from "@/services/parent.service";
import { useTranslation } from "@/lib/i18n";
import { formatCurrency, formatDateShort, CATEGORY_LABELS } from "@/lib/utils";
import { CategoryIcon, IncomeIcon } from "@/components/ui/CategoryIcon";
import {
  MoreHorizontal, Users, ShieldAlert, Plus, Search, X,
  Clock, CheckCircle, XCircle, MapPin, Building2, Hash, UserCheck,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import toast from "react-hot-toast";
import axios from "axios";
import { useAuthStore } from "@/store/authStore";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

export default function ParentPage() {
  const { t } = useTranslation();
  useEffect(() => { document.title = `${t.parent.title} | SAVERA`; }, [t]);

  const { accessToken } = useAuthStore();

  const [students, setStudents]           = useState<any[]>([]);
  const [selected, setSelected]           = useState<any | null>(null);
  const [selectedData, setSelectedData]   = useState<any | null>(null);
  const [loading, setLoading]             = useState(true);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [showFindChild, setShowFindChild] = useState(false);
  const [searchCode, setSearchCode]       = useState("");
  const [searching, setSearching]         = useState(false);
  const [foundStudent, setFoundStudent]   = useState<any | null>(null);
  const [sending, setSending]             = useState(false);
  const [sentRequests, setSentRequests]   = useState<any[]>([]);

  const authHeaders = () => ({ headers: { Authorization: `Bearer ${accessToken}` } });

  const fetchStudents = () =>
    parentService.getStudents()
      .then(r => {
        const data = r.data.data;
        setStudents(data);
        if (data.length > 0) viewStudent(data[0]);
      })
      .catch(() => toast.error("Gagal memuat data"));

  const fetchSentRequests = () =>
    axios.get(`${API}/parent/link-requests`, authHeaders())
      .then(r => setSentRequests(r.data.data || []))
      .catch(() => {});

  useEffect(() => {
    Promise.all([fetchStudents(), fetchSentRequests()]).finally(() => setLoading(false));
  }, []);

  const viewStudent = async (student: any) => {
    setSelected(student);
    setLoadingDetail(true);
    try {
      const res = await parentService.getStudentDashboard(student.id);
      setSelectedData(res.data.data);
    } catch {
      toast.error("Gagal memuat detail anak");
    } finally {
      setLoadingDetail(false);
    }
  };

  const handleSearch = async () => {
    const code = searchCode.trim().toUpperCase();
    if (!code) return toast.error("Masukkan kode mahasiswa");
    if (!/^SVR-[A-Z0-9]{5}$/.test(code)) return toast.error("Format kode tidak valid. Contoh: SVR-AB3CD");
    setSearching(true);
    setFoundStudent(null);
    try {
      const res = await axios.get(`${API}/parent/find-student/${code}`, authHeaders());
      setFoundStudent(res.data.data);
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Mahasiswa tidak ditemukan");
    } finally {
      setSearching(false);
    }
  };

  const handleConfirmChild = async () => {
    if (!foundStudent) return;
    setSending(true);
    try {
      await axios.post(`${API}/parent/request-link-by-code`, { studentCode: foundStudent.studentCode }, authHeaders());
      toast.success("Permintaan berhasil dikirim. Menunggu persetujuan mahasiswa.");
      setShowFindChild(false);
      setSearchCode("");
      setFoundStudent(null);
      fetchSentRequests();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Gagal mengirim permintaan");
    } finally {
      setSending(false);
    }
  };

  const handleCloseModal = () => {
    setShowFindChild(false);
    setSearchCode("");
    setFoundStudent(null);
  };

  const statusIcon = (status: string) => {
    if (status === "PENDING")  return <Clock className="w-4 h-4 text-amber-500" />;
    if (status === "APPROVED") return <CheckCircle className="w-4 h-4 text-emerald-500" />;
    if (status === "REJECTED") return <XCircle className="w-4 h-4 text-red-500" />;
  };
  const statusLabel = (status: string) => {
    if (status === "PENDING")  return t.parent.requestPending;
    if (status === "APPROVED") return t.parent.requestAccepted;
    return t.common.reject;
  };

  return (
    <DashboardLayout>
      <div className="space-y-5 max-w-4xl animate-fade-in">
        {/* Header */}
        <div className="flex items-start justify-between flex-wrap gap-3">
          <div>
            <h1 className="text-xl font-bold text-[#111827] dark:text-slate-100">{t.parent.title}</h1>
            <p className="text-sm text-[#9ca3af] dark:text-slate-500">{t.parent.subtitle}</p>
          </div>
          <Button onClick={() => setShowFindChild(true)} className="flex items-center gap-2 rounded-2xl bg-[#6F93A1] hover:bg-[#4A7B8C]">
            <Search className="w-4 h-4" /> Temukan Anak Saya
          </Button>
        </div>

        {/* Modal: Temukan Anak Saya */}
        <AnimatePresence>
          {showFindChild && (
            <>
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="fixed inset-0 bg-black/30 backdrop-blur-sm z-40"
                onClick={handleCloseModal} />
              <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }}
                className="fixed inset-x-4 top-1/2 -translate-y-1/2 max-w-sm mx-auto z-50 bg-white dark:bg-[#16202e] rounded-3xl border border-[#e2ecf0] dark:border-[#2a3a4e] p-6 shadow-2xl">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-bold text-[#111827] dark:text-slate-100">Temukan Anak Saya</h3>
                  <button onClick={handleCloseModal} className="w-8 h-8 rounded-xl bg-[#f0f6f8] dark:bg-[#1e2a3a] flex items-center justify-center text-[#9ca3af] hover:text-[#6F93A1]">
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-sm text-[#9ca3af] dark:text-slate-500 mb-5">
                  Masukkan Kode ID Mahasiswa yang bisa dilihat anak Anda di menu Pengaturan.
                </p>

                {/* Search input */}
                <div className="flex gap-2 mb-4">
                  <div className="relative flex-1">
                    <div className="absolute left-3.5 top-1/2 -translate-y-1/2">
                      <Hash className="w-4 h-4 text-[#9ca3af]" />
                    </div>
                    <input
                      type="text"
                      placeholder="SVR-XXXXX"
                      value={searchCode}
                      onChange={e => { setSearchCode(e.target.value.toUpperCase()); setFoundStudent(null); }}
                      onKeyDown={e => e.key === "Enter" && handleSearch()}
                      maxLength={9}
                      className="w-full h-11 bg-[#f0f6f8] dark:bg-[#1e2a3a] border border-[#e2ecf0] dark:border-[#2a3a4e] rounded-2xl pl-10 pr-4 text-sm font-mono font-semibold text-[#374151] dark:text-slate-300 placeholder:text-[#9ca3af] outline-none focus:border-[#6F93A1] focus:ring-2 focus:ring-[#6F93A1]/20 transition-all tracking-widest"
                    />
                  </div>
                  <Button onClick={handleSearch} loading={searching} className="rounded-2xl px-5 h-11">
                    Cari
                  </Button>
                </div>

                {/* Result */}
                <AnimatePresence>
                  {foundStudent && (
                    <motion.div
                      initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                      className="bg-[#f0f6f8] dark:bg-[#1e2a3a] rounded-2xl p-4 mb-4 border border-[#daeaf0] dark:border-[#2a3a4e]"
                    >
                      <div className="flex items-center gap-3 mb-3">
                        <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#6F93A1] to-[#4A7B8C] flex items-center justify-center text-white font-bold text-base">
                          {foundStudent.name?.charAt(0).toUpperCase()}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-bold text-[#111827] dark:text-slate-100 truncate">{foundStudent.name}</p>
                          <p className="text-xs font-mono text-[#6F93A1]">{foundStudent.studentCode}</p>
                        </div>
                      </div>
                      <div className="space-y-1.5">
                        {foundStudent.university && (
                          <div className="flex items-center gap-2 text-xs text-[#6b7280] dark:text-slate-400">
                            <Building2 className="w-3.5 h-3.5 text-[#6F93A1] flex-shrink-0" />
                            <span className="truncate">{foundStudent.university}</span>
                          </div>
                        )}
                        {foundStudent.city && (
                          <div className="flex items-center gap-2 text-xs text-[#6b7280] dark:text-slate-400">
                            <MapPin className="w-3.5 h-3.5 text-[#6F93A1] flex-shrink-0" />
                            <span>{foundStudent.city}</span>
                          </div>
                        )}
                      </div>
                      <Button
                        onClick={handleConfirmChild}
                        loading={sending}
                        className="w-full mt-4 rounded-2xl bg-[#6F93A1] hover:bg-[#4A7B8C] flex items-center justify-center gap-2"
                      >
                        <UserCheck className="w-4 h-4" />
                        Ya, Ini Anak Saya
                      </Button>
                    </motion.div>
                  )}
                </AnimatePresence>

                <p className="text-[11px] text-center text-[#9ca3af] dark:text-slate-500 leading-relaxed">
                  Setelah dikirim, anak Anda akan menerima notifikasi dan perlu menyetujui permintaan ini.
                </p>
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* Sent Requests Status */}
        {sentRequests.length > 0 && sentRequests.some(r => r.status === "PENDING") && (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
            className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-2xl p-4">
            <p className="text-xs font-bold text-amber-700 dark:text-amber-400 uppercase tracking-wide mb-2">Permintaan Terkirim</p>
            <div className="space-y-2">
              {sentRequests.filter(r => r.status === "PENDING").map((req: any) => (
                <div key={req.id} className="flex items-center gap-2 text-sm">
                  {statusIcon(req.status)}
                  <span className="text-[#374151] dark:text-slate-300 truncate">{req.student?.user?.name || req.student?.user?.email}</span>
                  <span className="ml-auto text-xs text-amber-600 dark:text-amber-400">{statusLabel(req.status)}</span>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {loading ? (
          <div className="flex justify-center py-16">
            <div className="w-8 h-8 border-2 border-[#6F93A1] border-t-transparent rounded-full animate-spin" />
          </div>
        ) : students.length === 0 ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="text-center py-20 bg-white dark:bg-[#16202e] rounded-3xl border border-[#e2ecf0] dark:border-[#2a3a4e] shadow-card">
            <Users className="w-14 h-14 mx-auto mb-4 text-[#9ca3af] dark:text-slate-500 opacity-40" />
            <h3 className="text-base font-bold text-[#374151] dark:text-slate-300 mb-2">{t.parent.noChildren}</h3>
            <p className="text-sm text-[#9ca3af] dark:text-slate-500 max-w-xs mx-auto">{t.parent.noChildrenDesc}</p>
            <Button onClick={() => setShowFindChild(true)} className="mt-4 rounded-2xl">
              <Search className="w-4 h-4 mr-2" /> Temukan Anak Saya
            </Button>
          </motion.div>
        ) : (
          <>
            {/* Horizontal Tabs for Multiple Children */}
            <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-hide">
              {students.map((student) => {
                const isSelected = selected?.id === student.id;
                return (
                  <button key={student.id} onClick={() => viewStudent(student)}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl whitespace-nowrap transition-all flex-shrink-0 ${
                      isSelected
                        ? "bg-[#6F93A1] text-white shadow-md font-bold"
                        : "bg-white dark:bg-[#16202e] border border-[#e2ecf0] dark:border-[#2a3a4e] text-[#6b7280] dark:text-slate-400 hover:bg-[#f0f6f8] dark:hover:bg-[#1e2a3a]"
                    }`}>
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                      isSelected ? "bg-white/20" : "bg-[#f0f6f8] dark:bg-[#1e2a3a] text-[#6F93A1]"
                    }`}>
                      {student.user?.name?.charAt(0)}
                    </div>
                    {student.user?.name}
                  </button>
                );
              })}
            </div>

            {/* Selected Child Detail */}
            <AnimatePresence mode="wait">
              {loadingDetail ? (
                <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex justify-center py-16">
                  <div className="w-8 h-8 border-2 border-[#6F93A1] border-t-transparent rounded-full animate-spin" />
                </motion.div>
              ) : selectedData ? (
                <motion.div key={selectedData.student.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.2 }} className="space-y-5">

                  {/* Warning banner */}
                  {(selectedData.financialStatus === "KRITIS" || selectedData.financialStatus === "WASPADA") && (
                    <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
                      className={`rounded-3xl p-4 flex items-center justify-between ${
                        selectedData.financialStatus === "KRITIS"
                          ? "bg-gradient-to-r from-[#FF1717] to-[#cc0000] text-white shadow-lg"
                          : "bg-amber-50 border border-amber-200 text-amber-800"
                      }`}>
                      <div className="flex items-center gap-3">
                        <ShieldAlert className={`w-6 h-6 ${selectedData.financialStatus === "KRITIS" ? "text-white" : "text-amber-600"}`} />
                        <div>
                          <p className="font-bold text-sm">{t.parent.warningStatus}</p>
                          <p className={`text-xs ${selectedData.financialStatus === "KRITIS" ? "text-white/90" : "text-amber-700"}`}>
                            {selectedData.financialStatus === "KRITIS" ? t.parent.criticalDesc : t.parent.cautionDesc}
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {/* Financial Summary */}
                  <div className="bg-white dark:bg-[#16202e] rounded-3xl border border-[#e2ecf0] dark:border-[#2a3a4e] p-5 shadow-card">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <h3 className="font-bold text-[#111827] dark:text-slate-100 text-lg">{t.parent.financialSummary}</h3>
                        <FinancialStatusBadge status={selectedData.financialStatus} />
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
                      <div className="bg-gradient-to-br from-[#6F93A1] to-[#4A7B8C] rounded-2xl p-4 text-white shadow-md">
                        <p className="text-xs text-white/80 mb-1">{t.parent.currentBalance}</p>
                        <p className="text-2xl font-bold">{formatCurrency(selectedData.balance)}</p>
                      </div>
                      <div className="bg-[#f0f6f8] dark:bg-[#1e2a3a] rounded-2xl p-4">
                        <p className="text-xs text-[#9ca3af] dark:text-slate-500 mb-1">{t.parent.monthlyIncome}</p>
                        <p className="text-lg font-bold text-emerald-600">{formatCurrency(selectedData.totalIncome)}</p>
                      </div>
                      <div className="bg-[#f0f6f8] dark:bg-[#1e2a3a] rounded-2xl p-4">
                        <p className="text-xs text-[#9ca3af] dark:text-slate-500 mb-1">{t.parent.monthlyExpense}</p>
                        <p className={`text-lg font-bold ${selectedData.totalExpense > selectedData.totalIncome ? "text-[#FF1717]" : "text-[#374151] dark:text-slate-300"}`}>
                          {formatCurrency(selectedData.totalExpense)}
                        </p>
                        <p className="text-[10px] text-[#9ca3af] dark:text-slate-500 mt-1">{t.parent.endMonthEstimate}</p>
                        <p className={`text-xs font-bold ${selectedData.predictedEndBalance < 0 ? "text-[#FF1717]" : "text-emerald-600"}`}>
                          {selectedData.predictedEndBalance >= 0 ? "+" : ""}{formatCurrency(selectedData.predictedEndBalance)}
                        </p>
                      </div>
                    </div>
                    <div className="mt-4 pt-4 border-t border-[#f0f6f8] dark:border-[#2a3a4e] flex items-center justify-between">
                      <div>
                        <p className="text-xs text-[#9ca3af] dark:text-slate-500">{t.parent.dailyAvgExpense}</p>
                        <p className="text-sm font-bold text-[#374151] dark:text-slate-300">{formatCurrency(selectedData.avgDailyExpense)} {t.parent.perDay}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-[#9ca3af] dark:text-slate-500">{t.parent.university}</p>
                        <p className="text-sm font-semibold text-[#374151] dark:text-slate-300">{selectedData.student?.user?.university || "—"}</p>
                      </div>
                    </div>
                  </div>

                  {/* Recent Transactions */}
                  {selectedData.recentTransactions?.length > 0 && (
                    <div className="bg-white dark:bg-[#16202e] rounded-3xl border border-[#e2ecf0] dark:border-[#2a3a4e] shadow-card overflow-hidden">
                      <div className="px-5 py-4 border-b border-[#f0f6f8] dark:border-[#2a3a4e] flex items-center justify-between">
                        <h3 className="font-bold text-[#111827] dark:text-slate-100">{t.parent.recentTransactions}</h3>
                        <span className="text-[10px] text-[#9ca3af] dark:text-slate-500 bg-[#f0f6f8] dark:bg-[#1e2a3a] px-2.5 py-1 rounded-full border border-[#e2ecf0] dark:border-[#2a3a4e]">{t.parent.readOnly}</span>
                      </div>
                      <div className="divide-y divide-[#f0f6f8] dark:divide-[#2a3a4e]">
                        {selectedData.recentTransactions.slice(0, 8).map((tx: any) => (
                          <div key={tx.id} className="flex items-center gap-3 px-5 py-3.5 hover:bg-[#f9fafb] dark:hover:bg-[#1e2a3a]/50 transition-colors">
                            <div className="flex-shrink-0">
                              {tx.type === "INCOME" ? <IncomeIcon size={18} /> : <CategoryIcon category={tx.category || "LAINNYA"} size={18} boxed />}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-[#374151] dark:text-slate-300 truncate">
                                {tx.type === "INCOME" ? (tx.source || "Pemasukan") : (CATEGORY_LABELS[tx.category] || tx.customCategory || "Pengeluaran")}
                              </p>
                              <p className="text-xs text-[#9ca3af] dark:text-slate-500">{formatDateShort(tx.transactionDate)}</p>
                            </div>
                            <p className={`text-sm font-bold font-mono ${tx.type === "INCOME" ? "text-emerald-600" : "text-[#111827] dark:text-slate-100"}`}>
                              {tx.type === "INCOME" ? "+" : "−"}{formatCurrency(parseFloat(tx.amount))}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </motion.div>
              ) : null}
            </AnimatePresence>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
