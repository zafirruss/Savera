# SAVERA Machine Learning Module

> **Status: Placeholder** — Modul ini akan diimplementasikan pada SAVERA v2.0 setelah dataset transaksi pengguna terkumpul.

## Overview

Folder ini adalah placeholder untuk komponen Machine Learning SAVERA yang akan dikembangkan di versi mendatang.

## Roadmap

Lihat [`roadmap.md`](./roadmap.md) untuk detail rencana implementasi AI.

## Struktur

```
machine-learning/
├── dataset/          # Data transaksi yang dikumpulkan dari v1
│   ├── raw/          # Data mentah dari database
│   └── processed/    # Data setelah preprocessing
├── models/           # Trained models (.pkl)
├── notebooks/        # Jupyter notebooks untuk eksplorasi
└── roadmap.md        # Rencana pengembangan AI
```

## Prasyarat untuk v2

- Minimal 10.000 transaksi dari 500+ pengguna
- Data transaksi selama minimal 3 bulan
- Label manual untuk Financial Behavior (Hemat/Normal/Boros)
