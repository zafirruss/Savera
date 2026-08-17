import { Response } from 'express';
import { AuthRequest } from '../middlewares/auth.middleware';
import prisma from '../config/prisma';
import { successResponse, errorResponse } from '../utils/response';

export const getWallet = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    const student = await prisma.student.findUnique({
      where: { userId },
      include: { wallet: true }
    });
    if (!student?.wallet) return errorResponse(res, 'Wallet tidak ditemukan', 404);
    return successResponse(res, student.wallet);
  } catch (error: any) {
    return errorResponse(res, error.message, 500);
  }
};

export const updateWalletSettings = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    const { balance, dailyBudget, monthlyBudget, monthlyAllowance } = req.body;

    const student = await prisma.student.findUnique({
      where: { userId },
      include: { wallet: true }
    });
    if (!student?.wallet) return errorResponse(res, 'Wallet tidak ditemukan', 404);

    const updated = await prisma.wallet.update({
      where: { id: student.wallet.id },
      data: {
        ...(balance !== undefined && { balance: parseFloat(balance) }),
        ...(dailyBudget !== undefined && { dailyBudget: parseFloat(dailyBudget) }),
        ...(monthlyBudget !== undefined && { monthlyBudget: parseFloat(monthlyBudget) }),
        ...(monthlyAllowance !== undefined && { monthlyAllowance: parseFloat(monthlyAllowance) })
      }
    });
    return successResponse(res, updated, 'Pengaturan wallet berhasil diperbarui');
  } catch (error: any) {
    return errorResponse(res, error.message, 500);
  }
};

export const completeOnboarding = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    const { balance, dailyBudget, monthlyBudget, monthlyAllowance, savingGoalName, savingGoalAmount, savingGoalDeadline } = req.body;

    const student = await prisma.student.findUnique({ where: { userId } });
    if (!student) return errorResponse(res, 'Profil mahasiswa tidak ditemukan', 404);

    await prisma.$transaction(async (tx) => {
      await tx.wallet.upsert({
        where: { studentId: student.id },
        update: {
          balance: parseFloat(balance || '0'),
          dailyBudget: parseFloat(dailyBudget || '0'),
          monthlyBudget: parseFloat(monthlyBudget || '0'),
          monthlyAllowance: parseFloat(monthlyAllowance || '0')
        },
        create: {
          studentId: student.id,
          balance: parseFloat(balance || '0'),
          dailyBudget: parseFloat(dailyBudget || '0'),
          monthlyBudget: parseFloat(monthlyBudget || '0'),
          monthlyAllowance: parseFloat(monthlyAllowance || '0')
        }
      });

      if (savingGoalName && savingGoalAmount && parseFloat(savingGoalAmount) > 0) {
        await tx.savingGoal.create({
          data: {
            studentId: student.id,
            name: savingGoalName,
            targetAmount: parseFloat(savingGoalAmount),
            deadline: savingGoalDeadline ? new Date(savingGoalDeadline) : null
          }
        });
      }

      await tx.user.update({ where: { id: userId }, data: { isOnboarded: true } });
    });

    return successResponse(res, null, 'Onboarding berhasil diselesaikan');
  } catch (error: any) {
    console.error('completeOnboarding error:', error);
    return errorResponse(res, error.message, 500);
  }
};
