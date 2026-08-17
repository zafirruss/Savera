import { Response } from 'express';
import { AuthRequest } from '../middlewares/auth.middleware';
import prisma from '../config/prisma';
import { successResponse, errorResponse } from '../utils/response';
import crypto from 'crypto';

/**
 * POST /api/parent/request-link
 * Orang tua mengirim permintaan untuk memantau mahasiswa berdasarkan email
 */
export const requestLinkToStudent = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    const { studentEmail, message } = req.body;

    if (!studentEmail) return errorResponse(res, 'Email mahasiswa wajib diisi', 400);

    // Cari student berdasarkan email
    const studentUser = await prisma.user.findUnique({
      where: { email: studentEmail },
      include: { student: true }
    });

    if (!studentUser) return errorResponse(res, 'Akun mahasiswa dengan email tersebut tidak ditemukan', 404);
    if (studentUser.role !== 'STUDENT') return errorResponse(res, 'Email ini bukan akun mahasiswa', 400);
    if (!studentUser.student) return errorResponse(res, 'Data mahasiswa tidak ditemukan', 404);

    // Cari parent record
    const parent = await prisma.parent.findUnique({ where: { userId } });
    if (!parent) return errorResponse(res, 'Profil orang tua tidak ditemukan', 404);

    // Cek apakah sudah terhubung
    if (studentUser.student.parentId === parent.id) {
      return errorResponse(res, 'Anda sudah terhubung dengan mahasiswa ini', 409);
    }

    // Cek apakah sudah ada request yang pending/approved
    const existingRequest = await prisma.parentLinkRequest.findUnique({
      where: { parentId_studentId: { parentId: parent.id, studentId: studentUser.student.id } }
    });

    if (existingRequest) {
      if (existingRequest.status === 'PENDING') return errorResponse(res, 'Permintaan sudah dikirim dan menunggu persetujuan', 409);
      if (existingRequest.status === 'APPROVED') return errorResponse(res, 'Anda sudah terhubung dengan mahasiswa ini', 409);
      // REJECTED → allow re-request, update the existing record
      await prisma.parentLinkRequest.update({
        where: { id: existingRequest.id },
        data: { status: 'PENDING', message: message || null, updatedAt: new Date() }
      });
    } else {
      await prisma.parentLinkRequest.create({
        data: { parentId: parent.id, studentId: studentUser.student.id, message: message || null }
      });
    }

    // Kirim notifikasi ke mahasiswa
    const parentUser = await prisma.user.findUnique({ where: { id: userId }, select: { name: true } });
    await prisma.notification.create({
      data: {
        userId: studentUser.id,
        type: 'LINK_REQUEST',
        title: 'Permintaan Orang Tua',
        message: `${parentUser?.name || 'Seseorang'} ingin memantau keuangan Anda sebagai orang tua. Silakan setujui atau tolak permintaan ini.`,
        data: { parentId: parent.id, parentName: parentUser?.name, requestId: existingRequest?.id }
      }
    });

    return successResponse(res, null, 'Permintaan berhasil dikirim. Menunggu persetujuan mahasiswa.');
  } catch (error: any) {
    console.error('requestLinkToStudent error:', error);
    return errorResponse(res, error.message, 500);
  }
};

/**
 * GET /api/student/parent-requests
 * Mahasiswa melihat daftar permintaan link dari orang tua
 */
export const getIncomingLinkRequests = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    const student = await prisma.student.findUnique({ where: { userId } });
    if (!student) return errorResponse(res, 'Profil mahasiswa tidak ditemukan', 404);

    const requests = await prisma.parentLinkRequest.findMany({
      where: { studentId: student.id },
      include: {
        parent: {
          include: {
            user: { select: { id: true, name: true, email: true, phone: true, avatar: true } }
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    return successResponse(res, requests, 'Daftar permintaan berhasil diambil');
  } catch (error: any) {
    return errorResponse(res, error.message, 500);
  }
};

/**
 * POST /api/student/parent-requests/:requestId/approve
 * Mahasiswa menyetujui permintaan orang tua
 */
export const approveLinkRequest = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    const { requestId } = req.params;

    const student = await prisma.student.findUnique({ where: { userId } });
    if (!student) return errorResponse(res, 'Profil mahasiswa tidak ditemukan', 404);

    const request = await prisma.parentLinkRequest.findFirst({
      where: { id: requestId, studentId: student.id }
    });
    if (!request) return errorResponse(res, 'Permintaan tidak ditemukan', 404);
    if (request.status !== 'PENDING') return errorResponse(res, 'Permintaan ini sudah diproses', 400);

    // Update request & link student to parent
    await prisma.$transaction([
      prisma.parentLinkRequest.update({
        where: { id: requestId },
        data: { status: 'APPROVED' }
      }),
      prisma.student.update({
        where: { id: student.id },
        data: { parentId: request.parentId }
      })
    ]);

    // Notify parent
    const parent = await prisma.parent.findUnique({
      where: { id: request.parentId },
      include: { user: { select: { id: true, name: true } } }
    });
    const studentUser = await prisma.user.findUnique({ where: { id: userId }, select: { name: true } });
    if (parent?.user) {
      await prisma.notification.create({
        data: {
          userId: parent.user.id,
          type: 'LINK_APPROVED',
          title: 'Permintaan Disetujui! ✅',
          message: `${studentUser?.name || 'Mahasiswa'} telah menyetujui permintaan Anda. Anda kini dapat memantau keuangannya.`
        }
      });
    }

    return successResponse(res, null, 'Permintaan berhasil disetujui');
  } catch (error: any) {
    console.error('approveLinkRequest error:', error);
    return errorResponse(res, error.message, 500);
  }
};

/**
 * POST /api/student/parent-requests/:requestId/reject
 * Mahasiswa menolak permintaan orang tua
 */
export const rejectLinkRequest = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    const { requestId } = req.params;

    const student = await prisma.student.findUnique({ where: { userId } });
    if (!student) return errorResponse(res, 'Profil mahasiswa tidak ditemukan', 404);

    const request = await prisma.parentLinkRequest.findFirst({
      where: { id: requestId, studentId: student.id }
    });
    if (!request) return errorResponse(res, 'Permintaan tidak ditemukan', 404);
    if (request.status !== 'PENDING') return errorResponse(res, 'Permintaan ini sudah diproses', 400);

    await prisma.parentLinkRequest.update({
      where: { id: requestId },
      data: { status: 'REJECTED' }
    });

    // Notify parent
    const parent = await prisma.parent.findUnique({
      where: { id: request.parentId },
      include: { user: { select: { id: true } } }
    });
    const studentUser = await prisma.user.findUnique({ where: { id: userId }, select: { name: true } });
    if (parent?.user) {
      await prisma.notification.create({
        data: {
          userId: parent.user.id,
          type: 'LINK_REJECTED',
          title: 'Permintaan Ditolak',
          message: `${studentUser?.name || 'Mahasiswa'} menolak permintaan pemantauan Anda.`
        }
      });
    }

    return successResponse(res, null, 'Permintaan berhasil ditolak');
  } catch (error: any) {
    return errorResponse(res, error.message, 500);
  }
};

/**
 * GET /api/parent/link-requests
 * Orang tua melihat status semua permintaan yang telah dikirim
 */
export const getSentLinkRequests = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    const parent = await prisma.parent.findUnique({ where: { userId } });
    if (!parent) return errorResponse(res, 'Profil orang tua tidak ditemukan', 404);

    const requests = await prisma.parentLinkRequest.findMany({
      where: { parentId: parent.id },
      include: {
        student: {
          include: {
            user: { select: { id: true, name: true, email: true, university: true, avatar: true } }
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    return successResponse(res, requests, 'Daftar permintaan terkirim');
  } catch (error: any) {
    return errorResponse(res, error.message, 500);
  }
};
