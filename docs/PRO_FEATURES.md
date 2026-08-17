# SAVERA PRO — Monetisasi & Fitur Berbayar

## Harga

| Plan | Harga | Tagihan |
|------|-------|---------|
| FREE | Rp 0 | Selamanya |
| PRO Monthly | Rp 29.000 | Per bulan |
| PRO Yearly | Rp 249.000 | Per tahun (hemat 28%) |

---

## Perbandingan FREE vs PRO

| Fitur | FREE | PRO |
|-------|------|-----|
| Transaksi per bulan | 50 | **Unlimited** |
| Target tabungan | 3 | **Unlimited** |
| Export format | CSV | **CSV + XLSX + PDF** |
| Riwayat analitik | 1 bulan | **12 bulan** |
| Budget kategori | 3 | **Semua (9+)** |
| Multiple orang tua | 1 | **Unlimited** |
| Kategori custom | — | **✅ Unlimited** |
| Smart insights harian | — | **✅ Setiap hari** |
| Achievement system | — | **✅ Penuh (10 achievement)** |
| Priority support | — | **✅ 24 jam** |
| Notifikasi email | — | **✅ Aktif** |
| Laporan PDF bulanan | — | **✅ Auto-generate** |
| Grafik perbandingan antar bulan | — | **✅ 12 bulan** |
| Sinkronisasi multi-device | — | **✅ Unlimited device** |

---

## Mengapa Harga Ini Layak?

### Nilai yang Diberikan PRO:
1. **Rp 29.000/bulan** = Rp 967/hari = kurang dari sepotong gorengan
2. Pengguna yang aktif mencatat keuangan rata-rata **hemat 15-20%** lebih besar
3. Untuk mahasiswa dengan uang bulanan Rp 2.000.000 → **hemat Rp 300.000-400.000/bulan**
4. ROI: bayar Rp 29.000, hemat hingga Rp 400.000 = **ROI 1.279%**

---

## Roadmap Monetisasi

### Fase 1 (Sekarang - Sudah Dibuat)
- [x] Halaman upgrade `/upgrade` dengan pricing jelas
- [x] Tabel perbandingan fitur FREE vs PRO
- [x] Endpoint `/api/subscription` untuk info plan
- [ ] Integrasi Midtrans/Xendit (perlu akun merchant)

### Fase 2 (Implementasi Pembayaran)
```
npm install midtrans-client
```
- Midtrans Snap untuk pembayaran QRIS, transfer bank, e-wallet
- Webhook untuk aktivasi PRO otomatis setelah pembayaran
- Simpan `subscriptionPlan`, `subscriptionExpiry` di tabel User

### Fase 3 (Monetisasi Tambahan)
- **Affiliate Program**: mahasiswa dapat komisi Rp 10.000 per referral yang upgrade
- **Diskon institusi**: harga khusus untuk universitas yang bulk-subscribe
- **Fitur orang tua berbayar**: paket "Parent Premium" Rp 15.000/bulan untuk alert real-time
- **API access**: untuk fintech apps yang ingin embed SAVERA Rp 99.000/bulan

---

## Implementasi Midtrans (Panduan Singkat)

### 1. Install
```bash
cd backend
npm install midtrans-client
```

### 2. Tambah env
```env
MIDTRANS_SERVER_KEY=SB-Mid-server-xxxxx
MIDTRANS_CLIENT_KEY=SB-Mid-client-xxxxx
MIDTRANS_IS_PRODUCTION=false
```

### 3. Buat payment endpoint
```typescript
// POST /api/subscription/checkout
const snap = new midtransClient.Snap({
  isProduction: false,
  serverKey: process.env.MIDTRANS_SERVER_KEY
});

const transaction = await snap.createTransaction({
  transaction_details: {
    order_id: `SAVERA-PRO-${userId}-${Date.now()}`,
    gross_amount: billing === 'yearly' ? 249000 : 29000
  },
  customer_details: { first_name: user.name, email: user.email }
});

return res.json({ token: transaction.token });
```

### 4. Webhook aktivasi
```typescript
// POST /api/subscription/webhook
// Midtrans sends notification when payment success
// → Update user.subscriptionPlan = 'PRO'
// → Update user.subscriptionExpiry = +30 days / +365 days
```
