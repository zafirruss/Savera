import { Response } from 'express';
import { AuthRequest } from '../middlewares/auth.middleware';
import prisma from '../config/prisma';
import { successResponse, errorResponse } from '../utils/response';

export const getBudgets = async (req: AuthRequest, res: Response) => {
  try {
    const now = new Date();
    const month = parseInt((req.query.month as string) || String(now.getMonth() + 1));
    const year = parseInt((req.query.year as string) || String(now.getFullYear()));

    const student = await prisma.student.findUnique({ where: { userId: req.user!.userId }, select: { id: true } });
    if (!student) return errorResponse(res, 'Profil mahasiswa tidak ditemukan', 404);

    const budgets = await prisma.budget.findMany({
      where: { studentId: student.id, month, year }
    });
    return successResponse(res, budgets);
  } catch (error: any) {
    return errorResponse(res, error.message, 500);
  }
};

export const upsertBudget = async (req: AuthRequest, res: Response) => {
  try {
    const { category, amount, month, year } = req.body;
    if (!category || !amount || !month || !year) return errorResponse(res, 'Semua field wajib diisi', 400);

    const student = await prisma.student.findUnique({ where: { userId: req.user!.userId }, select: { id: true } });
    if (!student) return errorResponse(res, 'Profil mahasiswa tidak ditemukan', 404);

    const budget = await prisma.budget.upsert({
      where: { studentId_category_month_year: { studentId: student.id, category, month: parseInt(month), year: parseInt(year) } },
      update: { amount: parseFloat(amount) },
      create: { studentId: student.id, category, amount: parseFloat(amount), month: parseInt(month), year: parseInt(year) }
    });
    return successResponse(res, budget, 'Budget berhasil disimpan');
  } catch (error: any) {
    return errorResponse(res, error.message, 500);
  }
};
