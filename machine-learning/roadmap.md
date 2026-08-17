# SAVERA AI/ML Roadmap

## 🎯 Tujuan
Mengintegrasikan kecerdasan buatan ke dalam SAVERA untuk memberikan rekomendasi keuangan yang lebih personal dan akurat.

---

## Tahap 1: Financial Behavior Classification

**Target: SAVERA v2.0**

### Tujuan
Mengklasifikasikan perilaku keuangan mahasiswa secara otomatis berdasarkan pola transaksi.

### Output
| Label | Deskripsi |
|-------|-----------|
| `HEMAT` | Pengeluaran < 70% budget |
| `NORMAL` | Pengeluaran 70-100% budget |
| `BOROS` | Pengeluaran > 100% budget |

### Model
- **Algorithm**: Random Forest Classifier
- **Library**: Scikit-Learn, Pandas, NumPy
- **Serving**: FastAPI

### Features
```python
features = [
    'total_expense_month',
    'monthly_budget',
    'expense_to_budget_ratio',
    'avg_daily_expense',
    'spending_frequency',
    'top_category',
    'days_over_daily_budget',
    'saving_rate'
]
```

### Dataset Requirements
- Minimal 5.000 records dengan label
- Distribusi label seimbang (balanced classes)
- Data span: minimal 3 bulan per user

---

## Tahap 2: Financial Risk Prediction

**Target: SAVERA v2.1**

### Tujuan
Memprediksi risiko kondisi keuangan mahasiswa untuk alert dini kepada orang tua.

### Output
| Label | Deskripsi |
|-------|-----------|
| `AMAN` | Saldo cukup hingga akhir bulan |
| `WASPADA` | Perlu perhatian, saldo mungkin tidak cukup |
| `KRITIS` | Saldo diprediksi habis sebelum akhir bulan |

### Model
- **Algorithm**: Random Forest Classifier + Gradient Boosting
- **Fitur tambahan**: Historical patterns, seasonal factors

---

## Tahap 3: Prediksi Saldo Akhir Bulan

**Target: SAVERA v2.2**

### Tujuan
Memprediksi saldo akhir bulan dengan akurasi lebih tinggi menggunakan ML dibanding rule-based saat ini.

### Model
- **Algorithm**: Random Forest Regressor + LSTM (untuk time-series)
- **Metric**: MAE, RMSE

### Keunggulan vs Rule-based (v1)
- Mempertimbangkan pola seasonal (awal bulan vs akhir bulan)
- Memperhitungkan historis spending pattern tiap user
- Adaptive terhadap perubahan kebiasaan

---

## Tahap 4: Personalized Financial Recommendation

**Target: SAVERA v3.0**

### Tujuan
Memberikan rekomendasi keuangan yang dipersonalisasi berdasarkan profil dan kebiasaan pengguna.

### Contoh Rekomendasi
- "Berdasarkan pola pengeluaranmu, kamu bisa hemat Rp 150.000/bulan di kategori Hiburan"
- "Mahasiswa dengan profil serupa berhasil menabung rata-rata Rp 500.000/bulan"
- "Budget transportasimu 40% lebih tinggi dari rata-rata mahasiswa di kotamu"

### Teknologi
- Collaborative Filtering
- Content-Based Filtering
- Hybrid Recommendation System

---

## Database Schema (Future-Proof)

Field yang sudah disiapkan di v1 untuk ML:

```sql
Transaction {
  amount              -- Nominal transaksi
  category            -- Kategori pengeluaran
  transactionDate     -- Tanggal transaksi
  remainingBalance    -- Saldo setelah transaksi
  dailyBudgetAtTime   -- Budget harian saat transaksi
  monthlyBudgetAtTime -- Budget bulanan saat transaksi
  spendingFrequency   -- Frekuensi belanja hari ini
  isUnusual           -- Flag transaksi tidak wajar
}

FinancialInsight {
  financialStatus     -- AMAN / WASPADA / KRITIS
  behaviorLabel       -- HEMAT / NORMAL / BOROS
  savingRate          -- Tingkat tabungan
  predictedEndBalance -- Prediksi saldo akhir bulan
}
```

---

## Timeline

```
Q1 2025: Data collection (v1 production)
Q2 2025: EDA & Feature Engineering
Q3 2025: Model Training & Validation (Tahap 1 & 2)
Q4 2025: SAVERA v2.0 with ML integration
Q1 2026: Tahap 3 & 4 development
```
