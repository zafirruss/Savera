/* eslint-disable @typescript-eslint/no-explicit-any */
import { Router } from 'express';
import { createTransaction, getTransactions, deleteTransaction } from '../controllers/transaction.controller';
import { authenticate } from '../middlewares/auth.middleware';

const router = Router();
router.use(authenticate);
router.get('/', getTransactions as any);
router.post('/', createTransaction as any);
router.delete('/:id', deleteTransaction as any);
export default router;
