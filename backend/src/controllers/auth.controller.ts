import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import prisma from '../config/prisma';
import { generateAccessToken, generateRefreshToken, verifyRefreshToken } from '../config/jwt';
import { successResponse, errorResponse } from '../utils/response';

function excludePassword(user: any) {
  const { password: _pw, ...rest } = user;
  return rest;
}

/** Generate unique student code format SVR-XXXXX */
async function generateStudentCode(): Promise<string> {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  for (let attempt = 0; attempt < 10; attempt++) {
    const suffix = Array.from({ length: 5 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
    const code = `SVR-${suffix}`;
    const exists = await prisma.student.findUnique({ where: { studentCode: code } });
    if (!exists) return code;
  }
  throw new Error('Gagal generate student code unik');
}

export const register = async (req: Request, res: Response) => {
  try {
    const { name, email, phone, password, role = 'STUDENT', university, city, parentName, parentEmail, parentPhone } = req.body;

    const existingUser = await prisma.user.findFirst({
      where: { OR: [{ email }, ...(phone ? [{ phone }] : [])] }
    });
    if (existingUser) return errorResponse(res, 'Email atau nomor telepon sudah terdaftar', 409);

    const hashedPassword = await bcrypt.hash(password, 12);

    // Pre-generate student code jika role STUDENT
    const studentCode = role === 'STUDENT' ? await generateStudentCode() : undefined;

    const user = await prisma.user.create({
      data: {
        name, email, phone: phone || null, password: hashedPassword,
        role: role as any, university, city,
        ...(role === 'STUDENT' && {
          student: { create: { studentCode, wallet: { create: { balance: 0, monthlyAllowance: 0, dailyBudget: 0, monthlyBudget: 0 } } } }
        }),
        ...(role === 'PARENT' && { parent: { create: {} } })
      },
      include: { student: true, parent: true }
    });

    // Link parent if student provides parent info
    if (role === 'STUDENT' && parentEmail && user.student) {
      let isNewParent = false;
      let parentUser = await prisma.user.findUnique({ where: { email: parentEmail } });
      
      if (!parentUser) {
        isNewParent = true;
        const defaultParentPassword = await bcrypt.hash('Orangtua123!', 12);
        parentUser = await prisma.user.create({
          data: {
            name: parentName || 'Orang Tua',
            email: parentEmail,
            phone: parentPhone || null,
            password: defaultParentPassword,
            role: 'PARENT',
            parent: { create: {} }
          },
          include: { parent: true }
        });
      }
      
      if ((parentUser as any).parent) {
        const parent = await prisma.parent.findUnique({ where: { userId: parentUser.id } });
        if (parent) {
          await prisma.student.update({
            where: { id: user.student.id },
            data: { parentId: parent.id }
          });
          
          if (isNewParent) {
            await prisma.notification.create({
              data: {
                userId: parentUser.id,
                type: 'PARENT_ALERT',
                title: 'Akun Orang Tua Dibuat',
                message: `Akun Anda telah dibuat otomatis. Anda dapat login menggunakan email ini dan password default: Orangtua123!`
              }
            });
          }
          await prisma.notification.create({
            data: {
              userId: parentUser.id,
              type: 'PARENT_ALERT',
              title: 'Anak Terhubung',
              message: `Anak Anda, ${user.name}, baru saja mendaftar dan terhubung dengan Anda.`
            }
          });
        }
      }
    }

    const tokenPayload = { userId: user.id, email: user.email, role: user.role };
    const accessToken = generateAccessToken(tokenPayload);
    const refreshToken = generateRefreshToken(tokenPayload);

    return successResponse(res, { user: excludePassword(user), accessToken, refreshToken }, 'Registrasi berhasil', 201);
  } catch (error: any) {
    console.error('Register error:', error);
    return errorResponse(res, error.message, 500);
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    const user = await prisma.user.findUnique({
      where: { email },
      include: { student: { include: { wallet: true } }, parent: true }
    });
    if (!user || !user.password) return errorResponse(res, 'Email atau password salah', 401);

    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) return errorResponse(res, 'Email atau password salah', 401);

    const tokenPayload = { userId: user.id, email: user.email, role: user.role };
    const accessToken = generateAccessToken(tokenPayload);
    const refreshToken = generateRefreshToken(tokenPayload);

    return successResponse(res, { user: excludePassword(user), accessToken, refreshToken }, 'Login berhasil');
  } catch (error: any) {
    return errorResponse(res, error.message, 500);
  }
};

export const refreshToken = async (req: Request, res: Response) => {
  try {
    const { refreshToken: token } = req.body;
    if (!token) return errorResponse(res, 'Refresh token diperlukan', 400);
    const payload = verifyRefreshToken(token);
    const user = await prisma.user.findUnique({ where: { id: payload.userId } });
    if (!user) return errorResponse(res, 'User tidak ditemukan', 404);
    const newPayload = { userId: user.id, email: user.email, role: user.role };
    const accessToken = generateAccessToken(newPayload);
    const newRefreshToken = generateRefreshToken(newPayload);
    return successResponse(res, { accessToken, refreshToken: newRefreshToken }, 'Token diperbarui');
  } catch {
    return errorResponse(res, 'Refresh token tidak valid', 401);
  }
};

export const googleCallback = async (req: Request, res: Response) => {
  try {
    const user = req.user as any;
    if (!user) return errorResponse(res, 'Google auth gagal', 401);
    const tokenPayload = { userId: user.id, email: user.email, role: user.role };
    const accessToken = generateAccessToken(tokenPayload);
    const refreshToken = generateRefreshToken(tokenPayload);
    res.redirect(`${process.env.FRONTEND_URL}/auth/callback?token=${accessToken}&refresh=${refreshToken}`);
  } catch (error: any) {
    return errorResponse(res, error.message, 500);
  }
};

export const sendOtp = async (req: Request, res: Response) => {
  try {
    const { phone } = req.body;
    if (!phone) return errorResponse(res, 'Nomor telepon diperlukan', 400);

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

    let user = await prisma.user.findUnique({ where: { phone } });
    if (!user) {
      user = await prisma.user.create({
        data: {
          name: 'User',
          email: `phone_${phone.replace(/\+/g, '')}@savera.temp`,
          phone,
          role: 'STUDENT',
          student: { create: { wallet: { create: { balance: 0, monthlyAllowance: 0, dailyBudget: 0, monthlyBudget: 0 } } } }
        }
      });
    }

    // Invalidate old OTPs
    await prisma.otpCode.updateMany({
      where: { userId: user.id, type: 'phone', isUsed: false },
      data: { isUsed: true }
    });

    await prisma.otpCode.create({ data: { userId: user.id, code: otp, type: 'phone', expiresAt } });

    console.log(`[OTP] ${phone}: ${otp}`);
    return successResponse(res, {
      message: 'OTP terkirim',
      ...(process.env.NODE_ENV === 'development' && { otp })
    }, 'OTP berhasil dikirim');
  } catch (error: any) {
    return errorResponse(res, error.message, 500);
  }
};

export const verifyOtp = async (req: Request, res: Response) => {
  try {
    const { phone, code } = req.body;
    if (!phone || !code) return errorResponse(res, 'Nomor telepon dan kode OTP diperlukan', 400);

    const user = await prisma.user.findUnique({ where: { phone } });
    if (!user) return errorResponse(res, 'Pengguna tidak ditemukan', 404);

    const otpRecord = await prisma.otpCode.findFirst({
      where: { userId: user.id, code, type: 'phone', isUsed: false, expiresAt: { gt: new Date() } },
      orderBy: { createdAt: 'desc' }
    });
    if (!otpRecord) return errorResponse(res, 'OTP tidak valid atau sudah kadaluarsa', 400);

    await prisma.otpCode.update({ where: { id: otpRecord.id }, data: { isUsed: true } });
    await prisma.user.update({ where: { id: user.id }, data: { isPhoneVerified: true } });

    const tokenPayload = { userId: user.id, email: user.email, role: user.role };
    const accessToken = generateAccessToken(tokenPayload);
    const refreshToken = generateRefreshToken(tokenPayload);
    return successResponse(res, { user: excludePassword(user), accessToken, refreshToken }, 'OTP berhasil diverifikasi');
  } catch (error: any) {
    return errorResponse(res, error.message, 500);
  }
};

export const getMe = async (req: any, res: Response) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.userId },
      include: {
        student: { include: { wallet: true, savingGoals: { where: { isCompleted: false } } } },
        parent: { include: { students: { include: { user: { select: { name: true, email: true } }, wallet: true } } } }
      }
    });
    if (!user) return errorResponse(res, 'Pengguna tidak ditemukan', 404);
    return successResponse(res, excludePassword(user), 'Data pengguna berhasil diambil');
  } catch (error: any) {
    return errorResponse(res, error.message, 500);
  }
};

export const forgotPassword = async (req: Request, res: Response) => {
  // Always return success to prevent email enumeration
  const { email } = req.body;
  if (!email) return res.json({ success: true, message: 'Jika email terdaftar, link reset akan dikirim.' });
  try {
    const user = await prisma.user.findUnique({ where: { email } });
    if (user) {
      // TODO: Generate token & send email via nodemailer
      // const token = crypto.randomBytes(32).toString('hex');
      // await sendResetEmail(user.email, token);
      console.log(`[DEV] Password reset requested for: ${email}`);
    }
  } catch {}
  return res.json({ success: true, message: 'Jika email terdaftar, link reset akan dikirim.' });
};
