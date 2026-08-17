import { Router, RequestHandler } from 'express';
import { getDashboardAnalytics, getMonthlyChart, getCategoryChart, getDailyChart, getSmartInsights } from '../controllers/analytics.controller';
import { authenticate } from '../middlewares/auth.middleware';

const router = Router();
router.use(authenticate);
router.get('/dashboard', getDashboardAnalytics as RequestHandler);
router.get('/monthly', getMonthlyChart as RequestHandler);
router.get('/category', getCategoryChart as RequestHandler);
router.get('/daily', getDailyChart as RequestHandler);
router.get('/insights', getSmartInsights as RequestHandler);
export default router;
