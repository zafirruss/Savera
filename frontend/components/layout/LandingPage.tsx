"use client";
import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowRight, Shield, TrendingUp, Bell, Users, BarChart3, Smartphone, Check, Star } from "lucide-react";

const features = [
  { icon: TrendingUp, title: "Smart Analytics",     desc: "Lihat tren pengeluaran, kategori terbesar, dan hari paling boros secara otomatis",    color: "bg-[#f0f6f8]", iconColor: "text-[#6F93A1]" },
  { icon: Shield,     title: "Budget Control",       desc: "Set budget harian & bulanan. Dapat peringatan saat 85% budget hampir habis",          color: "bg-emerald-50",  iconColor: "text-emerald-600" },
  { icon: Bell,       title: "Notifikasi Cerdas",    desc: "Alert otomatis untuk budget hampir habis, saldo menipis, dan pengeluaran tidak wajar", color: "bg-amber-50",    iconColor: "text-amber-600"  },
  { icon: Users,      title: "Dashboard Orang Tua", desc: "Pantau keuangan anak secara real-time dengan status Aman / Waspada / Kritis",         color: "bg-[#f0f6f8]",  iconColor: "text-[#6F93A1]"  },
  { icon: BarChart3,  title: "Laporan Lengkap",      desc: "Export laporan ke XLSX dan CSV. Analitik 12 bulan untuk pengguna PRO",                color: "bg-purple-50",   iconColor: "text-purple-600" },
  { icon: Smartphone, title: "Mobile Friendly",      desc: "Dioptimalkan untuk HP dengan bottom navigation intuitif seperti app native",          color: "bg-emerald-50",  iconColor: "text-emerald-600"},
];

const testimonials = [
  { name: "Andi R.", univ: "Universitas Indonesia",  text: "Sebelum pakai SAVERA, uang bulanan selalu habis di tengah bulan. Sekarang bisa nabung Rp 300rb tiap bulan!", stars: 5 },
  { name: "Siti N.", univ: "ITS Surabaya",           text: "Fitur dashboard orang tua bikin mama tenang. Dia bisa pantau keuangan saya tanpa harus tanya terus.",       stars: 5 },
  { name: "Budi K.", univ: "UNPAD Bandung",          text: "Notifikasi budget-nya berguna banget. Jadi sadar ternyata saya boros di kategori hiburan.",                  stars: 5 },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#F9FAFB] text-[#111827] font-body overflow-x-hidden">

      {/* ── Navbar ── */}
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur border-b border-[#e2ecf0] px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-[#6F93A1] to-[#4A7B8C] flex items-center justify-center font-bold text-white text-sm shadow-md">S</div>
            <span className="text-lg font-bold text-[#111827]">SAVERA</span>
          </div>
          <div className="hidden md:flex items-center gap-6 text-sm text-[#6b7280]">
            <a href="#fitur"    className="hover:text-[#6F93A1] transition-colors cursor-pointer">Fitur</a>
            <a href="#cara-kerja" className="hover:text-[#6F93A1] transition-colors cursor-pointer">Cara Kerja</a>
            <a href="#harga"    className="hover:text-[#6F93A1] transition-colors cursor-pointer">Harga</a>
          </div>
          <div className="flex items-center gap-2.5">
            <Link href="/auth/login"    className="text-sm font-semibold text-[#6b7280] hover:text-[#6F93A1] px-4 py-2 transition-colors hidden sm:block">Masuk</Link>
            <Link href="/auth/register" className="text-sm font-semibold bg-[#6F93A1] hover:bg-[#4A7B8C] text-white px-5 py-2.5 rounded-2xl transition-all hover:shadow-[0_4px_16px_rgba(111,147,161,0.35)] hover:-translate-y-0.5">
              Daftar Gratis
            </Link>
          </div>
        </div>
      </nav>

      {/* ── Hero ── */}
      <section className="relative overflow-hidden">
        {/* Background blobs */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-[#e8f4f7] rounded-full -translate-y-1/2 translate-x-1/3 blur-3xl opacity-60" />
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-[#daeaf0] rounded-full translate-y-1/3 -translate-x-1/4 blur-3xl opacity-40" />
        </div>

        <div className="relative max-w-6xl mx-auto px-6 pt-20 pb-16 text-center">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1, duration: 0.6, ease: [0.22,1,0.36,1] }}>
            <div className="inline-flex items-center gap-2 bg-[#f0f6f8] border border-[#daeaf0] rounded-full px-4 py-2 text-sm text-[#6F93A1] font-semibold mb-8">
              <span className="w-2 h-2 bg-[#6F93A1] rounded-full animate-pulse" />
              Gratis selamanya untuk mahasiswa
            </div>
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold mb-6 leading-tight text-[#111827]">
              Kelola Keuangan Lebih Cerdas<br />
              <span className="text-[#6F93A1]">untuk Mahasiswa &amp; Orang Tua</span>
            </h1>
            <p className="text-base sm:text-lg text-[#6b7280] mb-10 max-w-2xl mx-auto leading-relaxed">
              SAVERA membantu mahasiswa mengelola keuangan dengan analitik otomatis,
              peringatan budget, dan dashboard transparan untuk orang tua.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center mb-10">
              <Link href="/auth/register"
                className="inline-flex items-center justify-center gap-2 bg-[#6F93A1] hover:bg-[#4A7B8C] text-white px-8 py-4 rounded-2xl font-semibold text-base transition-all hover:shadow-[0_8px_24px_rgba(111,147,161,0.35)] hover:-translate-y-0.5">
                Mulai Gratis <ArrowRight className="w-4 h-4" />
              </Link>
              <Link href="/auth/login"
                className="inline-flex items-center justify-center gap-2 bg-white border-2 border-[#e2ecf0] hover:border-[#6F93A1] text-[#374151] px-8 py-4 rounded-2xl font-semibold text-base transition-all hover:shadow-md">
                Sudah Punya Akun
              </Link>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-5 text-sm text-[#9ca3af]">
              {["✅ Gratis selamanya", "✅ Tanpa kartu kredit", "✅ Data aman & terenkripsi", "✅ Setup 1 menit"].map(t => (
                <span key={t}>{t}</span>
              ))}
            </div>
          </motion.div>

          {/* Dashboard Preview */}
          <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4, duration: 0.6, ease: [0.22,1,0.36,1] }}
            className="mt-16 max-w-4xl mx-auto">
            <div className="bg-white rounded-3xl border border-[#e2ecf0] shadow-[0_20px_60px_rgba(111,147,161,0.15)] p-5 overflow-hidden">
              {/* Topbar */}
              <div className="flex items-center justify-between mb-5 pb-4 border-b border-[#f0f6f8]">
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-xl bg-gradient-to-br from-[#6F93A1] to-[#4A7B8C] flex items-center justify-center text-white text-xs font-bold">S</div>
                  <div>
                    <p className="text-xs text-[#9ca3af]">Welcome to Savera!</p>
                    <p className="text-xs font-semibold text-[#374151]">Smart Financial Tracker for Students and Parents</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs bg-[#f0f6f8] text-[#6F93A1] px-3 py-1 rounded-full font-semibold border border-[#daeaf0]">Upgrade Plan</span>
                  <div className="w-7 h-7 rounded-full bg-gradient-to-br from-[#6F93A1] to-[#4A7B8C] flex items-center justify-center text-white text-xs font-bold">B</div>
                </div>
              </div>

              {/* Stat cards row — realistic Rupiah values */}
              <div className="grid grid-cols-3 gap-3 mb-4">
                <div className="bg-gradient-to-br from-[#6F93A1] to-[#4A7B8C] rounded-2xl p-4 text-white">
                  <p className="text-xs text-white/70 mb-1">Saldo Saat Ini</p>
                  <p className="text-2xl font-bold">Rp 1.250.000</p>
                  <p className="text-xs text-white/70 mt-1">Status: Aman</p>
                </div>
                <div className="bg-[#f0f6f8] rounded-2xl p-4">
                  <p className="text-xs text-[#9ca3af] mb-1">Pemasukan Bulan Ini</p>
                  <p className="text-xl font-bold text-[#6F93A1]">Rp 2.000.000</p>
                  <p className="text-xs text-[#9ca3af] mt-1">Pengeluaran</p>
                  <p className="text-sm font-semibold text-[#374151]">Rp 750.000</p>
                </div>
                <div className="bg-[#f0f6f8] rounded-2xl p-4">
                  <p className="text-xs text-[#9ca3af] mb-1">Prediksi Akhir Bulan</p>
                  <p className="text-xl font-bold text-emerald-600">Rp 980.000</p>
                  <p className="text-xs text-[#9ca3af] mt-1">Surplus</p>
                  <p className="text-sm font-semibold text-emerald-600">+Rp 230.000</p>
                </div>
              </div>

              {/* Bottom row */}
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-[#f0f6f8] rounded-2xl p-4">
                  <p className="text-xs font-semibold text-[#374151] mb-3">Kategori Pengeluaran</p>
                  <div className="flex items-center gap-3">
                    <div className="w-20 h-20 rounded-full border-[6px] border-[#6F93A1] border-r-[#10B981] border-b-[#F59E0B] flex items-center justify-center">
                      <span className="text-[10px] font-bold text-[#6F93A1]">55%</span>
                    </div>
                    <div className="space-y-1.5">
                      {[["🍔 Makan","#6F93A1","55%"],["🚌 Transport","#10B981","19%"],["📚 Kuliah","#F59E0B","13%"]].map(([l,c,p])=>(
                        <div key={l as string} className="flex items-center gap-1.5 text-xs">
                          <div className="w-2 h-2 rounded-full" style={{background: c as string}} />
                          <span className="text-[#6b7280]">{l}</span>
                          <span className="font-semibold text-[#374151] ml-auto">{p}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="bg-[#f0f6f8] rounded-2xl p-4">
                  <p className="text-xs font-semibold text-[#374151] mb-2">Transaksi Terbaru</p>
                  <div className="space-y-1.5">
                    {[
                      ["Uang Bulanan","+Rp 2.000.000","text-emerald-600"],
                      ["Makan siang","−Rp 25.000","text-[#FF1717]"],
                      ["Transport","−Rp 15.000","text-[#FF1717]"],
                      ["Internet","−Rp 75.000","text-[#FF1717]"],
                    ].map(([n,a,c],i)=>(
                      <div key={i} className="flex items-center justify-between">
                        <span className="text-xs text-[#6b7280]">{n}</span>
                        <span className={`text-xs font-semibold ${c}`}>{a}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── Features ── */}
      <section id="fitur" className="py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <p className="text-sm font-semibold text-[#6F93A1] uppercase tracking-widest mb-3">Fitur Lengkap</p>
            <h2 className="text-3xl sm:text-4xl font-bold text-[#111827] mb-4">Semua yang Kamu Butuhkan</h2>
            <p className="text-[#6b7280] max-w-xl mx-auto leading-relaxed">Dari pencatatan transaksi hingga analitik cerdas, semua tersedia dalam satu aplikasi.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {features.map((f, i) => (
              <motion.div key={f.title}
                initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }} transition={{ delay: i * 0.08, duration: 0.4, ease: [0.22,1,0.36,1] }}
                className="bg-white rounded-3xl border border-[#e2ecf0] p-6 shadow-card hover:shadow-card-lg hover:-translate-y-1 transition-all cursor-default">
                <div className={`w-12 h-12 ${f.color} rounded-2xl flex items-center justify-center mb-4`}>
                  <f.icon className={`w-6 h-6 ${f.iconColor}`} />
                </div>
                <h3 className="font-bold text-[#111827] mb-2">{f.title}</h3>
                <p className="text-sm text-[#6b7280] leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── How it works ── */}
      <section id="cara-kerja" className="py-20 px-6 bg-[#f0f6f8]">
        <div className="max-w-4xl mx-auto text-center">
          <p className="text-sm font-semibold text-[#6F93A1] uppercase tracking-widest mb-3">Mudah Digunakan</p>
          <h2 className="text-3xl font-bold text-[#111827] mb-14">Mulai dalam 3 Langkah</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { n:"01", t:"Daftar 1 Menit",   d:"Buat akun dengan email atau nomor HP. Tidak perlu kartu kredit." },
              { n:"02", t:"Setup Keuangan",    d:"Input saldo saat ini, budget harian, dan target tabungan." },
              { n:"03", t:"Catat & Analisis",  d:"Catat transaksi dan lihat analitik keuanganmu secara otomatis." },
            ].map((s, i) => (
              <motion.div key={s.n}
                initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }} transition={{ delay: i * 0.15, duration: 0.4, ease: [0.22,1,0.36,1] }}
                className="flex flex-col items-center">
                <div className="w-14 h-14 rounded-3xl bg-gradient-to-br from-[#6F93A1] to-[#4A7B8C] flex items-center justify-center text-white font-bold text-lg mb-4 shadow-teal">
                  {s.n}
                </div>
                <h3 className="font-bold text-[#111827] mb-2">{s.t}</h3>
                <p className="text-sm text-[#6b7280] leading-relaxed">{s.d}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Testimonials ── */}
      <section className="py-20 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <p className="text-sm font-semibold text-emerald-600 uppercase tracking-widest mb-3">Testimoni Pengguna</p>
            <h2 className="text-3xl font-bold text-[#111827]">Kata Mereka tentang SAVERA</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {testimonials.map((t, i) => (
              <motion.div key={t.name}
                initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }} transition={{ delay: i * 0.1, duration: 0.4, ease: [0.22,1,0.36,1] }}
                className="bg-white rounded-3xl border border-[#e2ecf0] p-6 shadow-card hover:shadow-card-lg hover:-translate-y-1 transition-all">
                <div className="flex mb-3">
                  {Array.from({ length: t.stars }).map((_, j) => <Star key={j} className="w-4 h-4 text-amber-400 fill-amber-400" />)}
                </div>
                <p className="text-sm text-[#6b7280] leading-relaxed mb-4">"{t.text}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#6F93A1] to-[#4A7B8C] flex items-center justify-center text-white text-sm font-bold">
                    {t.name.charAt(0)}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[#111827]">{t.name}</p>
                    <p className="text-xs text-[#9ca3af]">{t.univ}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Pricing ── */}
      <section id="harga" className="py-20 px-6 bg-[#f0f6f8]">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-12">
            <p className="text-sm font-semibold text-[#6F93A1] uppercase tracking-widest mb-3">Harga Transparan</p>
            <h2 className="text-3xl font-bold text-[#111827] mb-3">Mulai Gratis, Upgrade Kapan Saja</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="bg-white rounded-3xl border border-[#e2ecf0] p-7 shadow-card">
              <p className="text-xs font-bold text-[#9ca3af] uppercase tracking-widest mb-3">GRATIS</p>
              <div className="text-4xl font-bold text-[#111827] mb-1">Rp 0</div>
              <p className="text-sm text-[#9ca3af] mb-6">Selamanya</p>
              <ul className="space-y-3 mb-7">
                {["50 transaksi/bulan","3 target tabungan","Export CSV","1 orang tua terhubung"].map(f=>(
                  <li key={f} className="flex items-center gap-2.5 text-sm text-[#374151]">
                    <Check className="w-4 h-4 text-[#6F93A1] flex-shrink-0" />{f}
                  </li>
                ))}
              </ul>
              <Link href="/auth/register" className="block text-center py-3 rounded-2xl border-2 border-[#e2ecf0] text-sm font-semibold text-[#374151] hover:border-[#6F93A1] hover:text-[#6F93A1] transition-all">
                Mulai Gratis
              </Link>
            </div>
            <div className="relative bg-gradient-to-br from-[#6F93A1] to-[#4A7B8C] rounded-3xl p-7 text-white shadow-teal overflow-hidden">
              <div className="absolute top-4 right-4 bg-amber-400 text-amber-900 text-[10px] font-bold px-2.5 py-1 rounded-full">POPULER</div>
              <p className="text-xs font-bold text-white/70 uppercase tracking-widest mb-3">PRO</p>
              <div className="text-4xl font-bold mb-1">Rp 29rb</div>
              <p className="text-sm text-white/70 mb-6">/bulan · atau Rp 249rb/tahun</p>
              <ul className="space-y-3 mb-7">
                {["Transaksi unlimited","Saving goals unlimited","Export XLSX + CSV","Analitik 12 bulan","Smart insights harian","Achievement system","Priority support 24 jam"].map(f=>(
                  <li key={f} className="flex items-center gap-2.5 text-sm text-white">
                    <Check className="w-4 h-4 text-amber-300 flex-shrink-0" />{f}
                  </li>
                ))}
              </ul>
              <Link href="/auth/register" className="block text-center py-3 rounded-2xl bg-white text-[#4A7B8C] font-bold text-sm hover:bg-[#f0f6f8] transition-colors">
                Coba PRO Gratis 7 Hari
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── Final CTA ── */}
      <section className="py-20 px-6">
        <div className="max-w-2xl mx-auto text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5, ease: [0.22,1,0.36,1] }}
            className="bg-gradient-to-br from-[#6F93A1] to-[#4A7B8C] rounded-3xl p-12 shadow-teal text-center text-white">
            <h2 className="text-3xl font-bold mb-4">Mulai Perjalanan Finansialmu Hari Ini 🚀</h2>
            <p className="text-white/80 mb-8 leading-relaxed">Bergabung dengan ribuan mahasiswa yang sudah lebih cerdas mengelola keuangan. Gratis, tanpa kartu kredit.</p>
            <Link href="/auth/register"
              className="inline-flex items-center gap-2 bg-white hover:bg-[#f0f6f8] text-[#4A7B8C] px-10 py-4 rounded-2xl font-bold text-base transition-all hover:shadow-lg hover:-translate-y-0.5">
              Buat Akun Gratis <ArrowRight className="w-5 h-5" />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="border-t border-[#e2ecf0] py-8 px-6">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-xl bg-gradient-to-br from-[#6F93A1] to-[#4A7B8C] flex items-center justify-center font-bold text-white text-xs">S</div>
            <span className="font-bold text-[#111827]">SAVERA</span>
          </div>
          <p className="text-sm text-[#9ca3af]">© 2025 SAVERA — Aplikasi Keuangan Cerdas untuk Mahasiswa</p>
          <div className="flex gap-4 text-sm text-[#9ca3af]">
            <Link href="/auth/login"    className="hover:text-[#6F93A1] transition-colors">Masuk</Link>
            <Link href="/auth/register" className="hover:text-[#6F93A1] transition-colors">Daftar</Link>
            <a href="#fitur" className="hover:text-[#6F93A1] transition-colors">Fitur</a>
            <a href="#harga" className="hover:text-[#6F93A1] transition-colors">Harga</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
