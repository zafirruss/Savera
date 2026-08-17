/* eslint-disable @typescript-eslint/no-explicit-any */
import { Router } from 'express';
import { exportTransactions } from '../controllers/export.controller';
import { authenticate } from '../middlewares/auth.middleware';

const router = Router();
router.use(authenticate);
router.get('/transactions', exportTransactions as any);
export default router;
