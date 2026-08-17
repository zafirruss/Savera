/* eslint-disable @typescript-eslint/no-explicit-any */
import { Router } from 'express';
import { updateProfile, changePassword } from '../controllers/user.controller';
import { authenticate } from '../middlewares/auth.middleware';

const router = Router();
router.use(authenticate);
router.put('/profile', updateProfile as any);
router.put('/password', changePassword as any);
export default router;
