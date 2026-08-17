import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Admin user
  const adminPass = await bcrypt.hash('admin123', 12);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@savera.app' },
    update: {},
    create: { name: 'Admin SAVERA', email: 'admin@savera.app', password: adminPass, role: 'ADMIN', isEmailVerified: true, isOnboarded: true }
  });

  // Demo student
  const studentPass = await bcrypt.hash('student123', 12);
  const studentUser = await prisma.user.upsert({
    where: { email: 'student@savera.app' },
    update: {},
    create: {
      name: 'Budi Santoso', email: 'student@savera.app', password: studentPass,
      role: 'STUDENT', isEmailVerified: true, isOnboarded: true,
      university: 'Universitas Indonesia', city: 'Depok',
      student: {
        create: {
          wallet: {
            create: { balance: 1500000, dailyBudget: 80000, monthlyBudget: 2000000, monthlyAllowance: 2000000 }
          },
          savingGoals: {
            create: [{ name: 'Beli Laptop', targetAmount: 8000000, currentAmount: 2500000, deadline: new Date('2025-06-30') }]
          }
        }
      }
    }
  });

  // Demo parent
  const parentPass = await bcrypt.hash('parent123', 12);
  await prisma.user.upsert({
    where: { email: 'parent@savera.app' },
    update: {},
    create: {
      name: 'Siti Rahayu', email: 'parent@savera.app', password: parentPass,
      role: 'PARENT', isEmailVerified: true, isOnboarded: true,
      parent: { create: {} }
    }
  });

  console.log('✅ Seed completed!');
  console.log('📧 Demo accounts:');
  console.log('   Admin: admin@savera.app / admin123');
  console.log('   Student: student@savera.app / student123');
  console.log('   Parent: parent@savera.app / parent123');
}

main().catch(console.error).finally(() => prisma.$disconnect());

async function seedTransactions() {
  // Cari student wallet yang sudah dibuat
  const student = await prisma.student.findUnique({ where: { userId: (await prisma.user.findUnique({ where: { email: 'student@savera.app' } }))!.id }, include: { wallet: true } });
  if (!student?.wallet) return;

  const walletId = student.wallet.id;
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();

  // Hapus transaksi lama kalau ada
  await prisma.transaction.deleteMany({ where: { walletId } });

  // Reset saldo
  await prisma.wallet.update({ where: { id: walletId }, data: { balance: 1500000 } });

  const transactions = [
    // Pemasukan bulan ini
    { type: 'INCOME' as const, amount: 2000000, source: 'Uang Bulanan', note: 'Transfer dari Orang Tua', transactionDate: new Date(year, month, 1), remainingBalance: 3500000 },
    // Pengeluaran bulan ini - realistis mahasiswa
    { type: 'EXPENSE' as const, amount: 500000, category: 'KOS', note: 'Bayar kos bulan ini', transactionDate: new Date(year, month, 1), remainingBalance: 3000000 },
    { type: 'EXPENSE' as const, amount: 75000, category: 'INTERNET', note: 'Paket data Telkomsel', transactionDate: new Date(year, month, 3), remainingBalance: 2925000 },
    { type: 'EXPENSE' as const, amount: 25000, category: 'MAKAN', note: 'Nasi padang + es teh', transactionDate: new Date(year, month, 5), remainingBalance: 2900000 },
    { type: 'EXPENSE' as const, amount: 15000, category: 'TRANSPORT', note: 'Gojek ke kampus', transactionDate: new Date(year, month, 5), remainingBalance: 2885000 },
    { type: 'EXPENSE' as const, amount: 45000, category: 'KULIAH', note: 'Fotokopi materi kuliah', transactionDate: new Date(year, month, 6), remainingBalance: 2840000 },
    { type: 'EXPENSE' as const, amount: 30000, category: 'MAKAN', note: 'Makan siang bareng teman', transactionDate: new Date(year, month, 7), remainingBalance: 2810000 },
    { type: 'EXPENSE' as const, amount: 22000, category: 'MINUM', note: 'Kopi kenangan', transactionDate: new Date(year, month, 8), remainingBalance: 2788000 },
    { type: 'EXPENSE' as const, amount: 54000, category: 'HIBURAN', note: 'Netflix bulan ini', transactionDate: new Date(year, month, 9), remainingBalance: 2734000 },
    { type: 'EXPENSE' as const, amount: 18000, category: 'TRANSPORT', note: 'Grab ke stasiun', transactionDate: new Date(year, month, 10), remainingBalance: 2716000 },
    { type: 'EXPENSE' as const, amount: 35000, category: 'MAKAN', note: 'Makan malam warteg', transactionDate: new Date(year, month, 12), remainingBalance: 2681000 },
    { type: 'EXPENSE' as const, amount: 120000, category: 'BELANJA', note: 'Beli buku kuliah', transactionDate: new Date(year, month, 14), remainingBalance: 2561000 },
    { type: 'EXPENSE' as const, amount: 20000, category: 'MAKAN', note: 'Sarapan bubur ayam', transactionDate: new Date(year, month, 15), remainingBalance: 2541000 },
    { type: 'EXPENSE' as const, amount: 12000, category: 'TRANSPORT', note: 'Angkot pulang kampus', transactionDate: new Date(year, month, 16), remainingBalance: 2529000 },
    { type: 'EXPENSE' as const, amount: 65000, category: 'KESEHATAN', note: 'Beli obat di apotek', transactionDate: new Date(year, month, 18), remainingBalance: 2464000 },
    { type: 'EXPENSE' as const, amount: 28000, category: 'MAKAN', note: 'Bakso + es jeruk', transactionDate: new Date(year, month, 20), remainingBalance: 2436000 },
    { type: 'EXPENSE' as const, amount: 40000, category: 'MINUM', note: 'Boba sama teman', transactionDate: new Date(year, month, 22), remainingBalance: 2396000 },
  ];

  for (const tx of transactions) {
    await prisma.transaction.create({
      data: { walletId, type: tx.type, amount: tx.amount, category: tx.type === 'EXPENSE' ? (tx as any).category : undefined, source: tx.type === 'INCOME' ? (tx as any).source : undefined, note: tx.note, transactionDate: tx.transactionDate, remainingBalance: tx.remainingBalance }
    });
  }

  // Update wallet balance to last remaining balance
  await prisma.wallet.update({ where: { id: walletId }, data: { balance: 2396000 } });
  console.log(`✅ Seeded ${transactions.length} demo transactions`);
}

// Call at end of main
seedTransactions().catch(console.error);


async function seedBudgets() {
  const user = await prisma.user.findUnique({ where: { email: 'student@savera.app' } });
  if (!user) return;
  const student = await prisma.student.findUnique({ where: { userId: user.id }, include: { wallet: true } });
  if (!student?.wallet) return;
  const walletId = student.wallet.id;
  const now = new Date();
  const month = now.getMonth() + 1;
  const year = now.getFullYear();

  await prisma.budget.deleteMany({ where: { walletId } });

  const budgets = [
    { category: 'MAKAN', amount: 350000 },
    { category: 'TRANSPORT', amount: 200000 },
    { category: 'INTERNET', amount: 100000 },
    { category: 'HIBURAN', amount: 100000 },
    { category: 'KULIAH', amount: 150000 },
    { category: 'MINUM', amount: 100000 },
    { category: 'KESEHATAN', amount: 100000 },
    { category: 'KOS', amount: 500000 },
  ];

  for (const b of budgets) {
    await prisma.budget.create({ data: { walletId, category: b.category as any, amount: b.amount, month, year } });
  }
  console.log(`✅ Seeded ${budgets.length} demo budgets`);
}

async function seedSavingGoals() {
  const user = await prisma.user.findUnique({ where: { email: 'student@savera.app' } });
  if (!user) return;
  const student = await prisma.student.findUnique({ where: { userId: user.id }, include: { wallet: true } });
  if (!student?.wallet) return;

  await prisma.savingGoal.deleteMany({ where: { studentId: student.id } });

  const deadline1 = new Date();
  deadline1.setMonth(deadline1.getMonth() + 6);
  const deadline2 = new Date();
  deadline2.setMonth(deadline2.getMonth() + 2);

  await prisma.savingGoal.createMany({
    data: [
      { studentId: student.id, name: 'Beli Laptop', targetAmount: 8000000, currentAmount: 2500000, deadline: deadline1, isCompleted: false },
      { studentId: student.id, name: 'Liburan Bali', targetAmount: 5000000, currentAmount: 3000000, deadline: deadline2, isCompleted: false },
      { studentId: student.id, name: 'HP Baru', targetAmount: 1200000, currentAmount: 1200000, deadline: null, isCompleted: true },
    ]
  });
  console.log('✅ Seeded 3 demo saving goals');
}

seedBudgets().catch(console.error);
seedSavingGoals().catch(console.error);

async function seedNotifications() {
  const user = await prisma.user.findUnique({ where: { email: 'student@savera.app' } });
  if (!user) return;
  const student = await prisma.student.findUnique({ where: { userId: user.id }, include: { wallet: true } });
  if (!student?.wallet) return;
  const walletId = student.wallet.id;

  await prisma.notification.deleteMany({ where: { walletId } });

  await prisma.notification.createMany({
    data: [
      { walletId, type: 'DAILY_SUMMARY', title: 'Ringkasan Harian', message: 'Pengeluaran kemarin: Rp 72.000 dari budget harian Rp 80.000. Bagus!', isRead: true },
      { walletId, type: 'SAVING_GOAL_REACHED', title: 'Target Tabungan Tercapai! 🎉', message: 'Selamat! Kamu berhasil mencapai target tabungan HP Baru sebesar Rp 1.200.000!', isRead: false },
      { walletId, type: 'BUDGET_WARNING', title: 'Budget Makan Hampir Habis', message: 'Pengeluaran untuk Makan sudah mencapai 81% dari budget bulanan (Rp 285.000 / Rp 350.000).', isRead: false },
      { walletId, type: 'UNUSUAL_EXPENSE', title: 'Pengeluaran Tidak Wajar', message: 'Transaksi Rp 120.000 untuk Belanja lebih besar dari rata-rata pengeluaranmu.', isRead: false },
    ]
  });
  console.log('✅ Seeded 4 demo notifications');
}

seedNotifications().catch(console.error);

async function seedAchievements() {
  const user = await prisma.user.findUnique({ where: { email: 'student@savera.app' } });
  if (!user) return;
  const student = await prisma.student.findUnique({ where: { userId: user.id } });
  if (!student) return;

  await prisma.achievement.deleteMany({ where: { studentId: student.id } });

  const now = new Date();
  const week = new Date(now.getTime() - 7 * 86400000);
  const twoWeeks = new Date(now.getTime() - 14 * 86400000);

  await prisma.achievement.createMany({
    data: [
      { studentId: student.id, name: 'Pencatat Pertama', description: 'Catat transaksi pertamamu', icon: '📝', unlockedAt: twoWeeks },
      { studentId: student.id, name: 'Rajin Mencatat', description: 'Catat 10 transaksi', icon: '✍️', unlockedAt: week },
      { studentId: student.id, name: 'Penabung Pemula', description: 'Buat target tabungan pertama', icon: '🐷', unlockedAt: week },
      { studentId: student.id, name: 'Hemat Sejati', description: 'Pengeluaran di bawah 70% budget', icon: '💚', unlockedAt: now },
    ]
  });
  console.log('✅ Seeded 4 demo achievements');
}

seedAchievements().catch(console.error);
