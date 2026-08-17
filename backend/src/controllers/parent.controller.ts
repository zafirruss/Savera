import { Response } from 'express';
import { AuthRequest } from '../middlewares/auth.middleware';
import prisma from '../config/prisma';
import { successResponse, errorResponse } from '../utils/response';
import {
  calculateFinancialStatus, calculateBehaviorLabel,
  predictEndBalance, getDaysLeftInMonth, getDaysElapsedInMonth
} from '../utils/analytics';

export const getLinkedStudents = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    const parent = await prisma.parent.findUnique({
      where: { userId },
      include: {
        students: {
          include: {
            user: {
              select: { id: true, name: true, email: true, phone: true, university: true, city: true, avatar: true }
            },
            wallet: true,
            savingGoals: { where: { isCompleted: false } }
          }
        }
      }
    });
    if (!parent) return errorResponse(res, 'Profil orang tua tidak ditemukan', 404);
    return successResponse(res, parent.students);
  } catch (error: any) {
    return errorResponse(res, error.message, 500);
  }
};

export const getStudentDashboard = async (req: AuthRequest, res: Response) => {
  try {
    const { studentId } = req.params;
    const userId = req.user!.userId;

    // Verify parent owns this student
    const parent = await prisma.parent.findUnique({
      where: { userId },
      include: { students: { select: { id: true } } }
    });
    if (!parent) return errorResponse(res, 'Profil orang tua tidak ditemukan', 404);

    const isLinked = parent.students.some(s => s.id === studentId);
    if (!isLinked) return errorResponse(res, 'Tidak memiliki akses ke data mahasiswa ini', 403);

    const student = await prisma.student.findUnique({
      where: { id: studentId },
      include: {
        user: { select: { id: true, name: true, email: true, phone: true, university: true, city: true, avatar: true } },
        wallet: true,
        savingGoals: true
      }
    });
    if (!student) return errorResponse(res, 'Data mahasiswa tidak ditemukan', 404);
    if (!student.wallet) return errorResponse(res, 'Wallet mahasiswa tidak ditemukan', 404);

    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);
    const walletId = student.wallet.id;

    const [incomeAgg, expenseAgg, recentTransactions, categoryAgg] = await Promise.all([
      prisma.transaction.aggregate({
        where: { walletId, type: 'INCOME', transactionDate: { gte: monthStart, lte: monthEnd } },
        _sum: { amount: true }
      }),
      prisma.transaction.aggregate({
        where: { walletId, type: 'EXPENSE', transactionDate: { gte: monthStart, lte: monthEnd } },
        _sum: { amount: true }
      }),
      prisma.transaction.findMany({
        where: { walletId },
        orderBy: { transactionDate: 'desc' },
        take: 10
      }),
      prisma.transaction.groupBy({
        by: ['category'],
        where: { walletId, type: 'EXPENSE', transactionDate: { gte: monthStart, lte: monthEnd } },
        _sum: { amount: true },
        orderBy: { _sum: { amount: 'desc' } },
        take: 1
      })
    ]);

    const balance = parseFloat(student.wallet.balance.toString());
    const monthlyBudget = parseFloat(student.wallet.monthlyBudget.toString());
    const totalExpense = parseFloat(expenseAgg._sum.amount?.toString() || '0');
    const totalIncome = parseFloat(incomeAgg._sum.amount?.toString() || '0');
    const daysElapsed = getDaysElapsedInMonth();
    const daysLeft = getDaysLeftInMonth();
    const avgDailyExpense = daysElapsed > 0 ? totalExpense / daysElapsed : 0;
    const avgDailyIncome = daysElapsed > 0 ? totalIncome / daysElapsed : 0;

    const financialStatus = calculateFinancialStatus(balance, monthlyBudget, totalExpense, daysLeft, avgDailyExpense);
    const behaviorLabel = calculateBehaviorLabel(totalExpense, monthlyBudget);
    const predictedEndBalance = predictEndBalance(balance, avgDailyExpense, avgDailyIncome, daysLeft);
    const topCategory = categoryAgg[0]?.category || null;
    const budgetUsagePercent = monthlyBudget > 0 ? Math.min(Math.round((totalExpense / monthlyBudget) * 100), 100) : 0;

    return successResponse(res, {
      student,
      wallet: student.wallet,
      recentTransactions,
      totalIncome,
      totalExpense,
      balance,
      monthlyBudget,
      financialStatus,
      behaviorLabel,
      predictedEndBalance,
      avgDailyExpense,
      topCategory,
      budgetUsagePercent,
      daysLeft,
      daysElapsed
    });
  } catch (error: any) {
    console.error('Parent dashboard error:', error);
    return errorResponse(res, error.message, 500);
  }
};
