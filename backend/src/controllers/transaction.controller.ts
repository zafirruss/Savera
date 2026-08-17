import { Response } from 'express';
import { AuthRequest } from '../middlewares/auth.middleware';
import prisma from '../config/prisma';
import { successResponse, errorResponse } from '../utils/response';

export const createTransaction = async (req: AuthRequest, res: Response) => {
  try {
    const { type, amount, category, customCategory, source, note, transactionDate } = req.body;
    const userId = req.user!.userId;

    if (!amount || parseFloat(amount) <= 0) return errorResponse(res, 'Nominal harus lebih dari 0', 400);
    if (type !== 'INCOME' && type !== 'EXPENSE') return errorResponse(res, 'Tipe transaksi tidak valid', 400);

    const student = await prisma.student.findUnique({
      where: { userId },
      include: { wallet: true }
    });
    if (!student?.wallet) return errorResponse(res, 'Wallet tidak ditemukan', 404);

    const wallet = student.wallet;
    const parsedAmount = parseFloat(amount);
    const currentBalance = parseFloat(wallet.balance.toString());
    const newBalance = type === 'INCOME'
      ? currentBalance + parsedAmount
      : currentBalance - parsedAmount;

    if (type === 'EXPENSE' && newBalance < 0) {
      return errorResponse(res, 'Saldo tidak mencukupi', 400);
    }

    // Count spending frequency today
    const todayStart = new Date(); todayStart.setHours(0, 0, 0, 0);
    const todayEnd = new Date(); todayEnd.setHours(23, 59, 59, 999);
    const todayCount = await prisma.transaction.count({
      where: { walletId: wallet.id, type: 'EXPENSE', transactionDate: { gte: todayStart, lte: todayEnd } }
    });

    // Create transaction + update wallet in a single transaction
    const [transaction] = await prisma.$transaction([
      prisma.transaction.create({
        data: {
          walletId: wallet.id,
          type,
          amount: parsedAmount,
          category: (category && category !== 'LAINNYA') ? category : null,
          customCategory: category === 'LAINNYA' ? (customCategory || null) : null,
          source: source || null,
          note: note || null,
          transactionDate: transactionDate ? new Date(transactionDate) : new Date(),
          remainingBalance: newBalance,
          dailyBudgetAtTime: parseFloat(wallet.dailyBudget.toString()),
          monthlyBudgetAtTime: parseFloat(wallet.monthlyBudget.toString()),
          spendingFrequency: todayCount + 1,
        }
      }),
      prisma.wallet.update({
        where: { id: wallet.id },
        data: { balance: newBalance }
      })
    ]);

    // Fire-and-forget notifications (don't block response)
    createNotifications(userId, wallet, newBalance, type, parsedAmount, todayStart, todayEnd).catch(console.error);

    return successResponse(res, transaction, 'Transaksi berhasil disimpan', 201);
  } catch (error: any) {
    console.error('createTransaction error:', error);
    return errorResponse(res, error.message, 500);
  }
};

async function createNotifications(
  userId: string,
  wallet: any,
  newBalance: number,
  type: string,
  amount: number,
  todayStart: Date,
  todayEnd: Date
) {
  const dailyBudget = parseFloat(wallet.dailyBudget.toString());
  const monthlyBudget = parseFloat(wallet.monthlyBudget.toString());

  if (type === 'EXPENSE') {
    const todayExpenses = await prisma.transaction.aggregate({
      where: { walletId: wallet.id, type: 'EXPENSE', transactionDate: { gte: todayStart, lte: todayEnd } },
      _sum: { amount: true }
    });
    const todayTotal = parseFloat(todayExpenses._sum.amount?.toString() || '0');

    if (dailyBudget > 0 && todayTotal >= dailyBudget * 0.85) {
      const pct = Math.min(Math.round((todayTotal / dailyBudget) * 100), 100);
      await prisma.notification.create({
        data: {
          userId,
          type: 'BUDGET_WARNING',
          title: 'Budget Harian Hampir Habis',
          message: `Pengeluaran hari ini sudah ${pct}% dari budget harian Anda (${new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(dailyBudget)}).`
        }
      });
    }

    if (newBalance > 0 && newBalance < 100000) {
      await prisma.notification.create({
        data: {
          userId,
          type: 'BALANCE_LOW',
          title: 'Saldo Menipis!',
          message: `Saldo kamu tinggal ${new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(newBalance)}. Segera hubungi orang tua atau isi saldo.`
        }
      });
    }

    // Check for unusual expense (> 3x average)
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const avgResult = await prisma.transaction.aggregate({
      where: { walletId: wallet.id, type: 'EXPENSE', transactionDate: { gte: monthStart } },
      _avg: { amount: true }
    });
    const avg = parseFloat(avgResult._avg.amount?.toString() || '0');
    if (avg > 0 && amount > avg * 3 && amount > 100000) {
      await prisma.notification.create({
        data: {
          userId,
          type: 'UNUSUAL_EXPENSE',
          title: 'Pengeluaran Tidak Wajar',
          message: `Transaksi ${new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(amount)} jauh lebih besar dari rata-rata pengeluaranmu.`
        }
      });
    }
  }
}

export const getTransactions = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    const { type, category, startDate, endDate, page = '1', limit = '20' } = req.query;
    const pageNum = Math.max(1, parseInt(page as string) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit as string) || 20));

    const student = await prisma.student.findUnique({
      where: { userId },
      include: { wallet: true }
    });
    if (!student?.wallet) return errorResponse(res, 'Wallet tidak ditemukan', 404);

    const where: any = { walletId: student.wallet.id };
    if (type && (type === 'INCOME' || type === 'EXPENSE')) where.type = type;
    if (category) where.category = category;
    if (startDate || endDate) {
      where.transactionDate = {};
      if (startDate) where.transactionDate.gte = new Date(startDate as string);
      if (endDate) {
        const end = new Date(endDate as string);
        end.setHours(23, 59, 59, 999);
        where.transactionDate.lte = end;
      }
    }

    const [transactions, total] = await Promise.all([
      prisma.transaction.findMany({
        where,
        orderBy: { transactionDate: 'desc' },
        skip: (pageNum - 1) * limitNum,
        take: limitNum
      }),
      prisma.transaction.count({ where })
    ]);

    return successResponse(res, {
      transactions,
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum)
    });
  } catch (error: any) {
    return errorResponse(res, error.message, 500);
  }
};

export const deleteTransaction = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.user!.userId;

    const student = await prisma.student.findUnique({
      where: { userId },
      include: { wallet: true }
    });
    if (!student?.wallet) return errorResponse(res, 'Wallet tidak ditemukan', 404);

    const transaction = await prisma.transaction.findFirst({
      where: { id, walletId: student.wallet.id }
    });
    if (!transaction) return errorResponse(res, 'Transaksi tidak ditemukan', 404);

    const amount = parseFloat(transaction.amount.toString());
    // Reverse the balance effect
    const balanceDelta = transaction.type === 'INCOME' ? -amount : amount;

    await prisma.$transaction([
      prisma.transaction.delete({ where: { id } }),
      prisma.wallet.update({
        where: { id: student.wallet.id },
        data: { balance: { increment: balanceDelta } }
      })
    ]);

    return successResponse(res, null, 'Transaksi berhasil dihapus');
  } catch (error: any) {
    return errorResponse(res, error.message, 500);
  }
};
