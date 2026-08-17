import { Response } from 'express';
import { AuthRequest } from '../middlewares/auth.middleware';
import prisma from '../config/prisma';
import { successResponse, errorResponse } from '../utils/response';

interface AchievementDef {
  name: string;
  description: string;
  icon: string;
  check: (stats: any) => boolean;
}

const ACHIEVEMENTS: AchievementDef[] = [
  { name: 'Pencatat Pertama', description: 'Catat transaksi pertamamu', icon: '📝', check: s => s.totalTransactions >= 1 },
  { name: 'Rajin Mencatat', description: 'Catat 10 transaksi', icon: '✍️', check: s => s.totalTransactions >= 10 },
  { name: 'Master Pencatat', description: 'Catat 50 transaksi', icon: '📚', check: s => s.totalTransactions >= 50 },
  { name: 'Penabung Pemula', description: 'Buat target tabungan pertama', icon: '🐷', check: s => s.totalGoals >= 1 },
  { name: 'Impian Tercapai', description: 'Selesaikan satu target tabungan', icon: '🏆', check: s => s.completedGoals >= 1 },
  { name: 'Hemat Sejati', description: 'Pengeluaran di bawah 70% budget selama 1 bulan', icon: '💚', check: s => s.hematMonths >= 1 },
  { name: 'Budget Master', description: 'Atur budget untuk semua kategori', icon: '📊', check: s => s.budgetCategories >= 9 },
  { name: 'Konsisten 7 Hari', description: 'Catat transaksi 7 hari berturut-turut', icon: '🔥', check: s => s.streakDays >= 7 },
  { name: 'Saldo Aman', description: 'Jaga saldo di atas Rp 500.000 selama sebulan penuh', icon: '🛡️', check: s => s.safeBalanceMonth === true },
  { name: 'Zero Boros', description: 'Tidak ada transaksi BOROS 3 bulan berturut', icon: '👑', check: s => s.normalMonths >= 3 },
];

async function computeStats(studentId: string, walletId: string) {
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

  const [
    totalTransactions,
    totalGoals,
    completedGoals,
    budgetCategories,
    insights,
    last7Days,
  ] = await Promise.all([
    prisma.transaction.count({ where: { walletId } }),
    prisma.savingGoal.count({ where: { studentId } }),
    prisma.savingGoal.count({ where: { studentId, isCompleted: true } }),
    prisma.budget.count({ where: { studentId, month: now.getMonth() + 1, year: now.getFullYear() } }),
    prisma.financialInsight.findMany({ where: { studentId }, orderBy: { createdAt: 'desc' }, take: 6 }),
    prisma.transaction.findMany({
      where: { walletId, transactionDate: { gte: new Date(Date.now() - 7 * 86400000) } },
      select: { transactionDate: true }
    }),
  ]);

  // Check 7-day streak
  const activeDays = new Set(last7Days.map(t => new Date(t.transactionDate).toISOString().split('T')[0]));
  let streakDays = 0;
  for (let i = 0; i < 7; i++) {
    const d = new Date(Date.now() - i * 86400000).toISOString().split('T')[0];
    if (activeDays.has(d)) streakDays++;
    else break;
  }

  const hematMonths = insights.filter(i => i.behaviorLabel === 'HEMAT').length;
  const normalMonths = insights.filter(i => i.behaviorLabel !== 'BOROS').length;

  return { totalTransactions, totalGoals, completedGoals, budgetCategories, hematMonths, normalMonths, streakDays, safeBalanceMonth: false };
}

export const getAchievements = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    const student = await prisma.student.findUnique({ where: { userId }, include: { wallet: true, achievements: true } });
    if (!student) return errorResponse(res, 'Profil mahasiswa tidak ditemukan', 404);

    const stats = await computeStats(student.id, student.wallet?.id || '');
    const earned = student.achievements.map(a => a.name);

    // Auto-unlock new achievements
    const newlyUnlocked: any[] = [];
    for (const def of ACHIEVEMENTS) {
      if (!earned.includes(def.name) && def.check(stats)) {
        const achievement = await prisma.achievement.create({
          data: { studentId: student.id, name: def.name, description: def.description, icon: def.icon }
        });
        await prisma.notification.create({
          data: {
            userId,
            type: 'SAVING_GOAL_REACHED',
            title: `Achievement Baru: ${def.name} ${def.icon}`,
            message: def.description
          }
        });
        newlyUnlocked.push(achievement);
      }
    }

    const allAchievements = await prisma.achievement.findMany({ where: { studentId: student.id }, orderBy: { unlockedAt: 'desc' } });
    const allDefs = ACHIEVEMENTS.map(def => ({
      ...def,
      unlocked: earned.includes(def.name) || newlyUnlocked.some(a => a.name === def.name),
      unlockedAt: allAchievements.find(a => a.name === def.name)?.unlockedAt || null
    }));

    return successResponse(res, {
      achievements: allDefs,
      earned: allDefs.filter(a => a.unlocked).length,
      total: ACHIEVEMENTS.length,
      newlyUnlocked,
      stats
    });
  } catch (error: any) {
    return errorResponse(res, error.message, 500);
  }
};
