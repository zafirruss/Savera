/* eslint-disable @typescript-eslint/no-explicit-any */
import { Router } from 'express';
import { getWallet, updateWalletSettings, completeOnboarding } from '../controllers/wallet.controller';
import { authenticate } from '../middlewares/auth.middleware';

const router = Router();
router.use(authenticate);
router.get('/', getWallet as any);
router.put('/settings', updateWalletSettings as any);
router.post('/onboarding', completeOnboarding as any);
export default router;
