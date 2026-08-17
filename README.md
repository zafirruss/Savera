# SAVERA — Smart Financial Tracker for Students and Parents

> Aplikasi manajemen keuangan cerdas untuk mahasiswa dan orang tua.  
> **Stack:** Next.js 15 + Express.js + PostgreSQL + Prisma

---

## 🎯 Demo Accounts (siap pakai setelah seed)

| Role | Email | Password |
|------|-------|----------|
| **Student** | student@savera.app | student123 |
| **Parent** | parent@savera.app | parent123 |
| **Admin** | admin@savera.app | admin123 |

---

## 🚀 Setup (5 Menit)

### Prerequisites
- Node.js 18+
- PostgreSQL 14+

### 1. Backend

```bash
cd backend

# Install
npm install

# Setup environment
cp .env.example .env
# Edit .env → isi DATABASE_URL dengan koneksi PostgreSQL kamu

# Setup database
npm run prisma:generate
npm run prisma:migrate
npm run prisma:seed    # ← penting! isi data demo

# Jalankan (port 5000)
npm run dev
```

### 2. Frontend

```bash
cd frontend

# Install
npm install

# Setup environment
cp .env.local.example .env.local
# Isi NEXT_PUBLIC_API_URL=http://localhost:5000/api (default sudah benar)

# Jalankan (port 3000)
npm run dev
```

### 3. Buka browser
```
http://localhost:3000
```

---

## 📁 Struktur Project

```
SAVERA/
├── frontend/          # Next.js 15 + Tailwind + Recharts
│   ├── app/           # 21 halaman (App Router)
│   ├── components/    # UI, charts, forms, layout
│   ├── hooks/         # Data fetching hooks
│   ├── services/      # API service layer
│   └── store/         # Zustand state management
│
├── backend/           # Express.js + TypeScript
│   ├── src/
│   │   ├── controllers/   # 14 controller
│   │   ├── routes/        # 14 route group
│   │   ├── middlewares/   # Auth, rate limit, validation
│   │   └── utils/         # Response helper, token, dll
│   └── prisma/
│       ├── schema.prisma  # 12 model
│       └── seed.ts        # Demo data
│
└── docs/              # Dokumentasi tambahan
```

---

## ✨ Fitur Utama

- **Dashboard** — Saldo, pemasukan, pengeluaran, prediksi akhir bulan
- **Transaksi** — Catat, cari, filter, sort, export CSV/XLSX
- **Budget** — Budget per kategori dengan alert 85%
- **Tabungan** — Target tabungan dengan progress circular
- **Analitik** — Grafik bulanan, kategori, harian, insight cerdas
- **Parent Dashboard** — Pantau keuangan anak (read-only)
- **Achievement** — 10 achievement dengan auto-unlock
- **Top-up** — Integrasi Midtrans (14 metode pembayaran)
- **Dark/Light Mode** — Toggle tema
- **Responsive** — Mobile-first dengan bottom navigation

---

## 🔧 Konfigurasi Opsional

### Google OAuth
```env
GOOGLE_CLIENT_ID=xxx
GOOGLE_CLIENT_SECRET=xxx
```

### Midtrans Pembayaran
```env
MIDTRANS_SERVER_KEY=SB-Mid-server-xxx
MIDTRANS_CLIENT_KEY=SB-Mid-client-xxx
```
> Tanpa Midtrans key → mode simulasi aktif otomatis

### Twilio OTP (SMS)
```env
TWILIO_ACCOUNT_SID=xxx
TWILIO_AUTH_TOKEN=xxx
TWILIO_PHONE_NUMBER=+1xxx
```
> Tanpa Twilio → OTP muncul di console/response (mode dev)

---

## 🛠 npm Scripts

### Backend
| Script | Deskripsi |
|--------|-----------|
| `npm run dev` | Development server |
| `npm run build` | Build TypeScript |
| `npm run prisma:generate` | Generate Prisma client |
| `npm run prisma:migrate` | Jalankan migration |
| `npm run prisma:seed` | Isi data demo |
| `npm run prisma:studio` | Buka Prisma Studio |

### Frontend
| Script | Deskripsi |
|--------|-----------|
| `npm run dev` | Development server |
| `npm run build` | Build untuk production |
| `npm run lint` | ESLint check |

---

## 🎨 Design System

- **Primary:** `#6F93A1` (teal-blue)
- **Danger:** `#FF1717`
- **Success:** `#10B981`
- **Radius:** 24px (semua card)
- **Font:** Plus Jakarta Sans

---

*SAVERA v2.2 — Smart Financial Tracker for Students and Parents*
