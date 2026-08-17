import { Response } from 'express';
import { AuthRequest } from '../middlewares/auth.middleware';
import prisma from '../config/prisma';
import { successResponse, errorResponse } from '../utils/response';
import bcrypt from 'bcryptjs';

export const updateProfile = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    const { name, university, city, timezone, phone } = req.body;

    // Check phone uniqueness if changing
    if (phone) {
      const existing = await prisma.user.findFirst({
        where: { phone, NOT: { id: userId } }
      });
      if (existing) return errorResponse(res, 'Nomor HP sudah digunakan akun lain', 409);
    }

    const user = await prisma.user.update({
      where: { id: userId },
      data: {
        ...(name && { name }),
        ...(university !== undefined && { university }),
        ...(city !== undefined && { city }),
        ...(timezone && { timezone }),
        ...(phone !== undefined && { phone: phone || null }),
      },
      select: {
        id: true, name: true, email: true, phone: true, avatar: true,
        role: true, isEmailVerified: true, isPhoneVerified: true,
        isOnboarded: true, university: true, city: true, timezone: true,
        subscriptionPlan: true, subscriptionExpiry: true,
        createdAt: true, updatedAt: true
      }
    });
    return successResponse(res, user, 'Profil berhasil diperbarui');
  } catch (error: any) {
    return errorResponse(res, error.message, 500);
  }
};

export const changePassword = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) return errorResponse(res, 'Password lama dan baru wajib diisi', 400);
    if (newPassword.length < 8) return errorResponse(res, 'Password baru minimal 8 karakter', 400);

    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user?.password) return errorResponse(res, 'Akun tidak memiliki password', 400);

    const isValid = await bcrypt.compare(currentPassword, user.password);
    if (!isValid) return errorResponse(res, 'Password lama tidak benar', 400);

    const hashed = await bcrypt.hash(newPassword, 12);
    await prisma.user.update({ where: { id: userId }, data: { password: hashed } });
    return successResponse(res, null, 'Password berhasil diubah');
  } catch (error: any) {
    return errorResponse(res, error.message, 500);
  }
};
