import { Response } from 'express';
import { AuthRequest } from '../middlewares/auth.middleware';
import prisma from '../config/prisma';
import { successResponse, errorResponse } from '../utils/response';

export const getNotifications = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    const { page = '1', limit = '20', unreadOnly } = req.query;
    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const where: any = { userId };
    if (unreadOnly === 'true') where.isRead = false;
    const [notifications, total, unreadCount] = await Promise.all([
      prisma.notification.findMany({ where, orderBy: { createdAt: 'desc' }, skip: (pageNum-1)*limitNum, take: limitNum }),
      prisma.notification.count({ where }),
      prisma.notification.count({ where: { userId, isRead: false } })
    ]);
    return successResponse(res, { notifications, total, unreadCount, page: pageNum, totalPages: Math.ceil(total/limitNum) });
  } catch (error: any) {
    return errorResponse(res, error.message, 500);
  }
};

export const markAsRead = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.user!.userId;
    await prisma.notification.updateMany({ where: { id, userId }, data: { isRead: true } });
    return successResponse(res, null, 'Notification marked as read');
  } catch (error: any) {
    return errorResponse(res, error.message, 500);
  }
};

export const markAllAsRead = async (req: AuthRequest, res: Response) => {
  try {
    await prisma.notification.updateMany({ where: { userId: req.user!.userId, isRead: false }, data: { isRead: true } });
    return successResponse(res, null, 'All notifications marked as read');
  } catch (error: any) {
    return errorResponse(res, error.message, 500);
  }
};
