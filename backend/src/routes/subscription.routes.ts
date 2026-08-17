/* eslint-disable @typescript-eslint/no-explicit-any */
import { Router } from 'express';
import { getSubscriptionInfo } from '../controllers/subscription.controller';
import { authenticate } from '../middlewares/auth.middleware';

const router = Router();
router.use(authenticate);
router.get('/', getSubscriptionInfo as any);
export default router;
