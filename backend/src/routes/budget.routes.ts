/* eslint-disable @typescript-eslint/no-explicit-any */
import { Router } from 'express';
import { getBudgets, upsertBudget } from '../controllers/budget.controller';
import { authenticate } from '../middlewares/auth.middleware';

const router = Router();
router.use(authenticate);
router.get('/', getBudgets as any);
router.post('/', upsertBudget as any);
export default router;
