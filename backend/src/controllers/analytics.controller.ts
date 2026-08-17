import { Response } from 'express';
import { AuthRequest } from '../middlewares/auth.middleware';
import prisma from '../config/prisma';
import { successResponse, errorResponse } from '../utils/response';
import {
  calculateFinancialStatus, calculateBehaviorLabel,
  predictEndBalance, getDaysLeftInMonth, getDaysElapsedInMonth
} from '../utils/analytics';

async function getStudentWallet(userId: string) {
  const student = await prisma.student.findUnique({
    where: { userId },
    include: { wallet: true }
  });
  return student?.wallet || null;
}

export const getDashboardAnalytics = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);

    const wallet = await getStudentWallet(userId);
    if (!wallet) return errorResponse(res, 'Wallet tidak ditemukan', 404);

    const walletId = wallet.id;

    const [incomeAgg, expenseAgg, categoryAgg] = await Promise.all([
      prisma.transaction.aggregate({
        where: { walletId, type: 'INCOME', transactionDate: { gte: monthStart, lte: monthEnd } },
        _sum: { amount: true }
      }),
      prisma.transaction.aggregate({
        where: { walletId, type: 'EXPENSE', transactionDate: { gte: monthStart, lte: monthEnd } },
        _sum: { amount: true }
      }),
      prisma.transaction.groupBy({
        by: ['category'],
        where: { walletId, type: 'EXPENSE', transactionDate: { gte: monthStart, lte: monthEnd } },
        _sum: { amount: true },
        orderBy: { _sum: { amount: 'desc' } },
        take: 1
      })
    ]);

    const totalIncome = parseFloat(incomeAgg._sum.amount?.toString() || '0');
    const totalExpense = parseFloat(expenseAgg._sum.amount?.toString() || '0');
    const balance = parseFloat(wallet.balance.toString());
    const monthlyBudget = parseFloat(wallet.monthlyBudget.toString());
    const dailyBudget = parseFloat(wallet.dailyBudget.toString());
    const daysElapsed = getDaysElapsedInMonth();
    const daysLeft = getDaysLeftInMonth();

    const avgDailyExpense = daysElapsed > 0 ? totalExpense / daysElapsed : 0;
    const avgDailyIncome = daysElapsed > 0 ? totalIncome / daysElapsed : 0;
    const topCategory = categoryAgg[0]?.category || null;

    const financialStatus = calculateFinancialStatus(balance, monthlyBudget, totalExpense, daysLeft, avgDailyExpense);
    const behaviorLabel = calculateBehaviorLabel(totalExpense, monthlyBudget);
    const predictedEndBalance = predictEndBalance(balance, avgDailyExpense, avgDailyIncome, daysLeft);

    const budgetUsagePercent = monthlyBudget > 0
      ? Math.min(Math.round((totalExpense / monthlyBudget) * 100), 100)
      : 0;
    const dailyBudgetUsagePercent = dailyBudget > 0
      ? Math.min(Math.round((avgDailyExpense / dailyBudget) * 100), 100)
      : 0;

    // Rule-based insights
    const insights: string[] = [];
    if (budgetUsagePercent >= 85) {
      insights.push(`Pengeluaran bulan ini sudah mencapai ${budgetUsagePercent}% dari budget bulanan.`);
    }
    if (topCategory) {
      insights.push(`Kategori pengeluaran terbesar bulan ini adalah ${topCategory.toLowerCase()}.`);
    }
    if (daysLeft > 0 && avgDailyExpense > 0) {
      const isSufficient = predictedEndBalance > 0 ? 'diperkirakan cukup' : 'mungkin tidak cukup';
      insights.push(`Saldo ${isSufficient} hingga akhir bulan berdasarkan rata-rata pengeluaran harian.`);
    }
    if (behaviorLabel === 'HEMAT') {
      insights.push('Pengeluaranmu jauh di bawah budget. Pertahankan kebiasaan hemat ini! 🎉');
    }

    // Auto-persist monthly insight (background, non-blocking)
    const student = await prisma.student.findUnique({ where: { userId }, select: { id: true } });
    if (student) {
      prisma.financialInsight.upsert({
        where: { studentId_month_year: { studentId: student.id, month: now.getMonth() + 1, year: now.getFullYear() } },
        update: {
          totalIncome, totalExpense, avgDailyExpense,
          topCategory: topCategory?.toString() || null,
          savingRate: totalIncome > 0 ? parseFloat(((1 - totalExpense / totalIncome) * 100).toFixed(2)) : 0,
          financialStatus, behaviorLabel,
          predictedEndBalance
        },
        create: {
          studentId: student.id,
          month: now.getMonth() + 1,
          year: now.getFullYear(),
          totalIncome, totalExpense, avgDailyExpense,
          topCategory: topCategory?.toString() || null,
          savingRate: totalIncome > 0 ? parseFloat(((1 - totalExpense / totalIncome) * 100).toFixed(2)) : 0,
          financialStatus, behaviorLabel,
          predictedEndBalance
        }
      }).catch(() => {}); // fire-and-forget
    }

    return successResponse(res, {
      balance, totalIncome, totalExpense, monthlyBudget, dailyBudget,
      avgDailyExpense, avgDailyIncome, predictedEndBalance,
      budgetUsagePercent, dailyBudgetUsagePercent,
      financialStatus, behaviorLabel, topCategory,
      daysLeft, daysElapsed, insights
    });
  } catch (error: any) {
    console.error('getDashboardAnalytics error:', error);
    return errorResponse(res, error.message, 500);
  }
};

export const getMonthlyChart = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    const year = parseInt((req.query.year as string) || String(new Date().getFullYear()));

    const wallet = await getStudentWallet(userId);
    if (!wallet) return errorResponse(res, 'Wallet tidak ditemukan', 404);

    const monthNames = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];

    const data = await Promise.all(
      Array.from({ length: 12 }, (_, i) => i + 1).map(async (month) => {
        const start = new Date(year, month - 1, 1);
        const end = new Date(year, month, 0, 23, 59, 59);
        const [inc, exp] = await Promise.all([
          prisma.transaction.aggregate({
            where: { walletId: wallet.id, type: 'INCOME', transactionDate: { gte: start, lte: end } },
            _sum: { amount: true }
          }),
          prisma.transaction.aggregate({
            where: { walletId: wallet.id, type: 'EXPENSE', transactionDate: { gte: start, lte: end } },
            _sum: { amount: true }
          })
        ]);
        return {
          month: monthNames[month - 1],
          income: parseFloat(inc._sum.amount?.toString() || '0'),
          expense: parseFloat(exp._sum.amount?.toString() || '0')
        };
      })
    );
    return successResponse(res, data);
  } catch (error: any) {
    return errorResponse(res, error.message, 500);
  }
};

export const getCategoryChart = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    const now = new Date();
    const month = parseInt((req.query.month as string) || String(now.getMonth() + 1));
    const year = parseInt((req.query.year as string) || String(now.getFullYear()));

    const wallet = await getStudentWallet(userId);
    if (!wallet) return errorResponse(res, 'Wallet tidak ditemukan', 404);

    const start = new Date(year, month - 1, 1);
    const end = new Date(year, month, 0, 23, 59, 59);

    const data = await prisma.transaction.groupBy({
      by: ['category', 'customCategory'],
      where: { walletId: wallet.id, type: 'EXPENSE', transactionDate: { gte: start, lte: end } },
      _sum: { amount: true }
    });

    const formatted = data
      .map(d => ({
        name: d.category || d.customCategory || 'Lainnya',
        value: parseFloat(d._sum.amount?.toString() || '0')
      }))
      .filter(d => d.value > 0)
      .sort((a, b) => b.value - a.value);

    return successResponse(res, formatted);
  } catch (error: any) {
    return errorResponse(res, error.message, 500);
  }
};

export const getDailyChart = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    const now = new Date();
    const month = parseInt((req.query.month as string) || String(now.getMonth() + 1));
    const year = parseInt((req.query.year as string) || String(now.getFullYear()));

    const wallet = await getStudentWallet(userId);
    if (!wallet) return errorResponse(res, 'Wallet tidak ditemukan', 404);

    const start = new Date(year, month - 1, 1);
    const end = new Date(year, month, 0, 23, 59, 59);
    const daysInMonth = end.getDate();

    const expenses = await prisma.transaction.findMany({
      where: { walletId: wallet.id, type: 'EXPENSE', transactionDate: { gte: start, lte: end } },
      select: { transactionDate: true, amount: true }
    });

    const dailyMap: Record<number, number> = {};
    expenses.forEach(t => {
      const day = new Date(t.transactionDate).getDate();
      dailyMap[day] = (dailyMap[day] || 0) + parseFloat(t.amount.toString());
    });

    const data = Array.from({ length: daysInMonth }, (_, i) => ({
      day: i + 1,
      expense: dailyMap[i + 1] || 0
    }));

    return successResponse(res, data);
  } catch (error: any) {
    return errorResponse(res, error.message, 500);
  }
};

export const getSmartInsights = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);

    const wallet = await getStudentWallet(userId);
    if (!wallet) return errorResponse(res, 'Wallet tidak ditemukan', 404);

    const transactions = await prisma.transaction.findMany({
      where: { walletId: wallet.id, type: 'EXPENSE', transactionDate: { gte: monthStart, lte: monthEnd } },
      orderBy: { transactionDate: 'asc' }
    });

    if (transactions.length === 0) {
      return successResponse(res, {
        totalExpense: 0, avgDailyExpense: 0,
        topExpense: null, topCategory: null,
        busiestDay: null, lightestDay: null,
        categoryBreakdown: []
      });
    }

    const totalExpense = transactions.reduce((s, t) => s + parseFloat(t.amount.toString()), 0);

    // Top single expense
    const topExpense = transactions.reduce((max, t) =>
      parseFloat(t.amount.toString()) > parseFloat(max.amount.toString()) ? t : max
    );

    // Category breakdown
    const categoryMap: Record<string, number> = {};
    transactions.forEach(t => {
      const cat = t.category || t.customCategory || 'LAINNYA';
      categoryMap[cat] = (categoryMap[cat] || 0) + parseFloat(t.amount.toString());
    });
    const sortedCats = Object.entries(categoryMap).sort((a, b) => b[1] - a[1]);
    const topCategory = sortedCats[0]
      ? { name: sortedCats[0][0], amount: sortedCats[0][1], percentage: Math.round((sortedCats[0][1] / totalExpense) * 100) }
      : null;

    // Daily breakdown
    const dayMap: Record<string, number> = {};
    transactions.forEach(t => {
      const day = new Date(t.transactionDate).toISOString().split('T')[0];
      dayMap[day] = (dayMap[day] || 0) + parseFloat(t.amount.toString());
    });
    const sortedDays = Object.entries(dayMap).sort((a, b) => b[1] - a[1]);
    const busiestDay = sortedDays[0] ? { date: sortedDays[0][0], amount: sortedDays[0][1] } : null;
    const lightestDay = sortedDays.length > 1 ? { date: sortedDays[sortedDays.length - 1][0], amount: sortedDays[sortedDays.length - 1][1] } : null;

    const daysElapsed = getDaysElapsedInMonth();
    const avgDailyExpense = daysElapsed > 0 ? totalExpense / daysElapsed : 0;

    return successResponse(res, {
      totalExpense,
      avgDailyExpense,
      topExpense: {
        amount: parseFloat(topExpense.amount.toString()),
        category: topExpense.category,
        customCategory: topExpense.customCategory,
        date: topExpense.transactionDate
      },
      topCategory,
      busiestDay,
      lightestDay,
      categoryBreakdown: sortedCats.map(([name, amount]) => ({
        name,
        amount,
        percentage: Math.round((amount / totalExpense) * 100)
      }))
    });
  } catch (error: any) {
    return errorResponse(res, error.message, 500);
  }
};
