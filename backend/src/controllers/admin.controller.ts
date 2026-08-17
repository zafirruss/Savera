import { Response } from 'express';
import { AuthRequest } from '../middlewares/auth.middleware';
import prisma from '../config/prisma';
import { successResponse, errorResponse } from '../utils/response';

const userSelect = {
  id: true, name: true, email: true, phone: true, avatar: true,
  role: true, isEmailVerified: true, isPhoneVerified: true,
  isOnboarded: true, university: true, city: true,
  createdAt: true, updatedAt: true
};

export const getStats = async (req: AuthRequest, res: Response) => {
  try {
    const [totalUsers, totalStudents, totalParents, totalTransactions] = await Promise.all([
      prisma.user.count(),
      prisma.student.count(),
      prisma.parent.count(),
      prisma.transaction.count()
    ]);
    return successResponse(res, { totalUsers, totalStudents, totalParents, totalTransactions });
  } catch (error: any) {
    return errorResponse(res, error.message, 500);
  }
};

export const getUsers = async (req: AuthRequest, res: Response) => {
  try {
    const { page = '1', limit = '20', role } = req.query;
    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const where: any = {};
    if (role) where.role = role;

    const [users, total] = await Promise.all([
      prisma.user.findMany({ where, select: userSelect, skip: (pageNum - 1) * limitNum, take: limitNum, orderBy: { createdAt: 'desc' } }),
      prisma.user.count({ where })
    ]);
    return successResponse(res, { users, total, page: pageNum, totalPages: Math.ceil(total / limitNum) });
  } catch (error: any) {
    return errorResponse(res, error.message, 500);
  }
};
