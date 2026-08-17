/* eslint-disable @typescript-eslint/no-explicit-any */
import { Router } from 'express';
import {
  getPaymentMethods,
  createProUpgrade,
  getMyPayments,
  getPaymentDetail,
  midtransWebhook,
  simulatePaymentSuccess,
} from '../controllers/payment.controller';
import { authenticate } from '../middlewares/auth.middleware';

const router = Router();

// Public - Midtrans webhook (no auth, verified by Midtrans signature)
router.post('/webhook/midtrans', midtransWebhook as any);

// Authenticated routes
router.use(authenticate as any);
router.get('/methods', getPaymentMethods as any);
router.post('/upgrade-pro', createProUpgrade as any);
router.get('/history', getMyPayments as any);
router.get('/detail/:orderId', getPaymentDetail as any);

// Dev only - simulate success
router.post('/simulate/:orderId', simulatePaymentSuccess as any);

export default router;
