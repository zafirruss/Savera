import { Router, RequestHandler } from 'express';
import { getStats, getUsers } from '../controllers/admin.controller';
import { authenticate, requireRole } from '../middlewares/auth.middleware';

const router = Router();
router.use(authenticate);
router.use(requireRole('ADMIN'));
router.get('/stats', getStats as RequestHandler);
router.get('/users', getUsers as RequestHandler);
export default router;
