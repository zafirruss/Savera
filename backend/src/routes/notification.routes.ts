/* eslint-disable @typescript-eslint/no-explicit-any */
import { Router } from 'express';
import { getNotifications, markAsRead, markAllAsRead } from '../controllers/notification.controller';
import { authenticate } from '../middlewares/auth.middleware';

const router = Router();
router.use(authenticate);
router.get('/', getNotifications as any);
// IMPORTANT: /read-all must be BEFORE /:id/read to avoid route conflict
router.put('/read-all', markAllAsRead as any);
router.put('/:id/read', markAsRead as any);

export default router;
