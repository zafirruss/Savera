import { Router, RequestHandler } from 'express';
import { getAchievements } from '../controllers/achievement.controller';
import { authenticate, requireRole } from '../middlewares/auth.middleware';

const router = Router();
router.use(authenticate);
router.use(requireRole('STUDENT'));
router.get('/', getAchievements as RequestHandler);
export default router;
