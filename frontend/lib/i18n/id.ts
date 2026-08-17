export interface Translations {
  common: {
    save: string; cancel: string; delete: string; edit: string; confirm: string;
    back: string; next: string; loading: string; success: string; error: string;
    search: string; viewAll: string; upgrade: string; logout: string;
    logoutTitle: string; logoutMessage: string; logoutConfirm: string;
    darkMode: string; lightMode: string; approve: string; reject: string; pending: string;
  };
  nav: {
    dashboard: string; transactions: string; savings: string; budget: string;
    analytics: string; achievements: string; payment: string; settings: string;
    overview: string; notifications: string; more: string; home: string; pro: string;
  };
  dashboard: {
    title: string; subtitle: string; greeting: (name: string) => string;
    balance: string; updatedToday: string; income: string; expense: string;
    monthlyIncome: string; monthlyExpense: string; dailyAvg: string;
    endOfMonthPrediction: string; addIncome: string; addExpense: string;
    spendingCategory: string; recentTransactions: string; monthlyTrend: string;
    savingGoals: string; noExpenseThisMonth: string; noTransactions: string;
    recordNow: string; startRecording: string; startRecordingDesc: string;
    recordIncome: string; recordExpense: string; budgetUsage: string;
    monthlyBudgetLabel: (month: string, year: number) => string;
    dailyBudgetLabel: string; overspendingAlert: string; overspendingDesc: string;
    warning: string; addIncomeTx: string;
  };
  auth: {
    login: string; register: string; email: string; password: string;
    confirmPassword: string; name: string; phone: string; university: string;
    city: string; role: string; student: string; parent: string;
    step: (step: number, total: number) => string;
    studentInfo: string; parentInfo: string; connectParent: string;
    connectParentDesc: string; parentName: string; parentEmail: string; parentPhone: string;
    skipStep: string; createAccount: string; registerBtn: string;
    haveAccount: string; noAccount: string; forgotPassword: string; loginBtn: string;
    passwordMatch: string; passwordNoMatch: string; registerSuccess: string;
    registerFailed: string; loginFailed: string; namePlaceholder: string; emailPlaceholder: string;
    passwordPlaceholder: string;
  };
  parent: {
    title: string; subtitle: string; noChildren: string; noChildrenDesc: string;
    addChild: string; addChildTitle: string; addChildDesc: string; childEmail: string;
    sendRequest: string; requestSent: string; requestPending: string; requestAccepted: string;
    financialSummary: string; currentBalance: string; monthlyIncome: string;
    monthlyExpense: string; endMonthEstimate: string; dailyAvgExpense: string;
    university: string; recentTransactions: string; readOnly: string;
    warningStatus: string; criticalDesc: string; cautionDesc: string; day: string; perDay: string;
  };
  notifications: {
    title: string; parentRequest: string;
    parentRequestDesc: (name: string) => string;
    approveSuccess: string; rejectSuccess: string; markAllRead: string; empty: string;
  };
  greeting: { morning: string; afternoon: string; evening: string; };
}



export const id: Translations = {
  // ── Common ──────────────────────────────────
  common: {
    save: 'Simpan',

    cancel: 'Batal',
    delete: 'Hapus',
    edit: 'Edit',
    confirm: 'Konfirmasi',
    back: 'Kembali',
    next: 'Lanjut',
    loading: 'Memuat...',
    success: 'Berhasil',
    error: 'Terjadi kesalahan',
    search: 'Cari...',
    viewAll: 'Lihat Semua',
    upgrade: 'Upgrade Plan',
    logout: 'Keluar',
    logoutTitle: 'Keluar dari SAVERA?',
    logoutMessage: 'Kamu akan keluar dari akun. Pastikan sudah menyimpan semua data.',
    logoutConfirm: 'Ya, Keluar',
    darkMode: 'Mode Gelap',
    lightMode: 'Mode Terang',
    approve: 'Setujui',
    reject: 'Tolak',
    pending: 'Menunggu',
  },

  // ── Navigation ───────────────────────────────
  nav: {
    dashboard: 'Dashboard',
    transactions: 'Transaksi',
    savings: 'Tabungan',
    budget: 'Budget',
    analytics: 'Analitik',
    achievements: 'Achievement',
    payment: 'Pembayaran',
    settings: 'Pengaturan',
    overview: 'Overview',
    notifications: 'Notifikasi',
    more: 'Lainnya',
    home: 'Home',
    pro: 'PRO',
  },

  // ── Dashboard ────────────────────────────────
  dashboard: {
    title: 'Dashboard Keuangan',
    subtitle: 'Smart Financial Tracker for Students and Parents',
    greeting: (name: string) => `Selamat datang, ${name}`,
    balance: 'Saldo Saat Ini',
    updatedToday: 'Diperbarui hari ini',
    income: 'Pemasukan',
    expense: 'Pengeluaran',
    monthlyIncome: 'Pemasukan Bulan Ini',
    monthlyExpense: 'Pengeluaran Bulan Ini',
    dailyAvg: 'Rata-rata harian',
    endOfMonthPrediction: 'Prediksi Akhir Bulan',
    addIncome: 'Tambah Pemasukan',
    addExpense: 'Tambah Pengeluaran',
    spendingCategory: 'Kategori Pengeluaran',
    recentTransactions: 'Transaksi Terakhir',
    monthlyTrend: 'Tren Bulanan',
    savingGoals: 'Target Tabungan',
    noExpenseThisMonth: 'Belum ada pengeluaran bulan ini',
    noTransactions: 'Belum ada transaksi terbaru',
    recordNow: 'Catat sekarang',
    startRecording: 'Mulai Catat Keuanganmu!',
    startRecordingDesc: 'Catat pemasukan dan pengeluaran pertamamu untuk melihat analitik keuangan yang cerdas.',
    recordIncome: 'Catat Pemasukan',
    recordExpense: 'Catat Pengeluaran',
    budgetUsage: 'Budget Usage',
    monthlyBudgetLabel: (month: string, year: number) => `Budget Bulanan (${month} ${year})`,
    dailyBudgetLabel: 'Rata-rata vs Budget Harian',
    overspendingAlert: 'Overspending Alert!',
    overspendingDesc: 'Pengeluaran melebihi budget. Saldo diperkirakan habis sebelum akhir bulan.',
    warning: 'Peringatan',
    addIncomeTx: '+ Catat Transaksi',
  },

  // ── Auth ─────────────────────────────────────
  auth: {
    login: 'Masuk',
    register: 'Daftar',
    email: 'Email',
    password: 'Password',
    confirmPassword: 'Konfirmasi Password',
    name: 'Nama Lengkap',
    phone: 'Nomor HP (opsional)',
    university: 'Universitas',
    city: 'Kota',
    role: 'Daftar sebagai',
    student: '🎓 Mahasiswa',
    parent: '👨‍👩‍👧 Orang Tua',
    step: (step: number, total: number) => `Langkah ${step} dari ${total}`,
    studentInfo: 'Info Mahasiswa',
    parentInfo: 'Informasi Tambahan',
    connectParent: 'Hubungkan Orang Tua',
    connectParentDesc: 'Opsional — orang tua bisa pantau keuanganmu',
    parentName: 'Nama Orang Tua',
    parentEmail: 'Email Orang Tua',
    parentPhone: 'No. HP Orang Tua',
    skipStep: 'Lewati, daftarkan saja akun saya →',
    createAccount: 'Buat Akun',
    registerBtn: 'Daftar',
    haveAccount: 'Sudah punya akun?',
    noAccount: 'Belum punya akun?',
    forgotPassword: 'Lupa password?',
    loginBtn: 'Masuk',
    passwordMatch: 'Password cocok',
    passwordNoMatch: 'Tidak cocok',
    registerSuccess: 'Akun berhasil dibuat! 🎉',
    registerFailed: 'Registrasi gagal',
    loginFailed: 'Login gagal',
    namePlaceholder: 'Nama lengkap',
    emailPlaceholder: 'Email gmail.com',
    passwordPlaceholder: 'Password (min. 8 karakter)',
  },

  // ── Parent ───────────────────────────────────
  parent: {
    title: 'Dashboard Orang Tua',
    subtitle: 'Pantau kondisi keuangan anak Anda dengan mudah',
    noChildren: 'Belum ada anak terhubung',
    noChildrenDesc: 'Tambahkan anak menggunakan email yang terdaftar di SAVERA, atau minta anak untuk mendaftarkan email Anda saat registrasi.',
    addChild: '+ Tambah Anak',
    addChildTitle: 'Hubungkan Akun Anak',
    addChildDesc: 'Masukkan email akun mahasiswa yang ingin Anda pantau. Permintaan akan dikirim dan menunggu persetujuan anak.',
    childEmail: 'Email Mahasiswa',
    sendRequest: 'Kirim Permintaan',
    requestSent: 'Permintaan terkirim! Menunggu persetujuan anak.',
    requestPending: 'Menunggu Persetujuan',
    requestAccepted: 'Terhubung',
    financialSummary: 'Ringkasan Keuangan',
    currentBalance: 'Saldo Saat Ini',
    monthlyIncome: 'Pemasukan Bulan Ini',
    monthlyExpense: 'Pengeluaran Bulan Ini',
    endMonthEstimate: 'Estimasi Sisa Akhir Bulan',
    dailyAvgExpense: 'Rata-rata Pengeluaran Harian',
    university: 'Universitas',
    recentTransactions: 'Transaksi Terakhir',
    readOnly: 'Hanya Baca',
    warningStatus: 'Status Peringatan',
    criticalDesc: 'Kondisi keuangan kritis! Saldo mungkin tidak cukup hingga akhir bulan.',
    cautionDesc: 'Perhatian! Pengeluaran mendekati batas budget.',
    day: 'hari',
    perDay: '/ hari',
  },

  // ── Notifications ────────────────────────────
  notifications: {
    title: 'Notifikasi',
    parentRequest: 'Permintaan Orang Tua',
    parentRequestDesc: (name: string) => `${name} ingin memantau keuangan Anda sebagai orang tua.`,
    approveSuccess: 'Permintaan disetujui',
    rejectSuccess: 'Permintaan ditolak',
    markAllRead: 'Tandai Semua Dibaca',
    empty: 'Tidak ada notifikasi',
  },

  // ── Greeting ─────────────────────────────────
  greeting: {
    morning: 'Selamat Pagi',
    afternoon: 'Selamat Siang',
    evening: 'Selamat Malam',
  },
};
