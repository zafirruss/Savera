import { Response } from 'express';
import { AuthRequest } from '../middlewares/auth.middleware';
import prisma from '../config/prisma';
import { successResponse, errorResponse } from '../utils/response';

async function getStudentId(userId: string): Promise<string | null> {
  const student = await prisma.student.findUnique({ where: { userId }, select: { id: true } });
  return student?.id || null;
}

export const getSavingGoals = async (req: AuthRequest, res: Response) => {
  try {
    const studentId = await getStudentId(req.user!.userId);
    if (!studentId) return errorResponse(res, 'Profil mahasiswa tidak ditemukan', 404);
    const goals = await prisma.savingGoal.findMany({
      where: { studentId },
      orderBy: { createdAt: 'desc' }
    });
    return successResponse(res, goals);
  } catch (error: any) {
    return errorResponse(res, error.message, 500);
  }
};

export const createSavingGoal = async (req: AuthRequest, res: Response) => {
  try {
    const studentId = await getStudentId(req.user!.userId);
    if (!studentId) return errorResponse(res, 'Profil mahasiswa tidak ditemukan', 404);

    const { name, targetAmount, deadline } = req.body;
    if (!name || !targetAmount) return errorResponse(res, 'Nama dan nominal target wajib diisi', 400);

    const goal = await prisma.savingGoal.create({
      data: {
        studentId,
        name,
        targetAmount: parseFloat(targetAmount),
        deadline: deadline ? new Date(deadline) : null
      }
    });
    return successResponse(res, goal, 'Target tabungan berhasil dibuat', 201);
  } catch (error: any) {
    return errorResponse(res, error.message, 500);
  }
};

export const updateSavingGoal = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const studentId = await getStudentId(req.user!.userId);
    if (!studentId) return errorResponse(res, 'Profil mahasiswa tidak ditemukan', 404);

    // Verify ownership
    const existing = await prisma.savingGoal.findFirst({ where: { id, studentId } });
    if (!existing) return errorResponse(res, 'Target tidak ditemukan', 404);

    const { name, targetAmount, currentAmount, deadline } = req.body;
    const updated = await prisma.savingGoal.update({
      where: { id },
      data: {
        ...(name && { name }),
        ...(targetAmount !== undefined && { targetAmount: parseFloat(targetAmount) }),
        ...(currentAmount !== undefined && { currentAmount: parseFloat(currentAmount) }),
        ...(deadline !== undefined && { deadline: deadline ? new Date(deadline) : null })
      }
    });

    // Check if completed
    if (!updated.isCompleted && updated.currentAmount >= updated.targetAmount) {
      const completed = await prisma.savingGoal.update({
        where: { id },
        data: { isCompleted: true, completedAt: new Date() }
      });
      // Send notification
      await prisma.notification.create({
        data: {
          userId: req.user!.userId,
          type: 'SAVING_GOAL_REACHED',
          title: 'Target Tabungan Tercapai! 🎉',
          message: `Selamat! Target tabungan "${completed.name}" berhasil tercapai!`
        }
      });
      return successResponse(res, completed, 'Target tabungan tercapai! 🎉');
    }

    return successResponse(res, updated, 'Target tabungan berhasil diperbarui');
  } catch (error: any) {
    return errorResponse(res, error.message, 500);
  }
};

export const deleteSavingGoal = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const studentId = await getStudentId(req.user!.userId);
    if (!studentId) return errorResponse(res, 'Profil mahasiswa tidak ditemukan', 404);

    const existing = await prisma.savingGoal.findFirst({ where: { id, studentId } });
    if (!existing) return errorResponse(res, 'Target tidak ditemukan', 404);

    await prisma.savingGoal.delete({ where: { id } });
    return successResponse(res, null, 'Target tabungan berhasil dihapus');
  } catch (error: any) {
    return errorResponse(res, error.message, 500);
  }
};
