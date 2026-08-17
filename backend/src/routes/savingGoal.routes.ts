/* eslint-disable @typescript-eslint/no-explicit-any */
import { Router } from 'express';
import { getSavingGoals, createSavingGoal, updateSavingGoal, deleteSavingGoal } from '../controllers/savingGoal.controller';
import { authenticate } from '../middlewares/auth.middleware';

const router = Router();
router.use(authenticate);
router.get('/', getSavingGoals as any);
router.post('/', createSavingGoal as any);
router.put('/:id', updateSavingGoal as any);
router.delete('/:id', deleteSavingGoal as any);
export default router;
