import { Response } from 'express';
import { AuthRequest } from '../middlewares/auth.middleware';
import { successResponse } from '../utils/response';

// PRO features are gated client-side for now.
// In production: integrate with Midtrans/Xendit payment gateway.
const FREE_LIMITS = {
  transactionsPerMonth: 50,
  savingGoals: 3,
  exportFormats: ['csv'],
  analyticsHistory: 1, // months
  parentLinked: 1,
  budgetCategories: 3,
};

const PRO_LIMITS = {
  transactionsPerMonth: -1, // unlimited
  savingGoals: -1,
  exportFormats: ['csv', 'xlsx', 'pdf'],
  analyticsHistory: 12,
  parentLinked: -1,
  budgetCategories: -1,
};

const PRO_FEATURES = [
  { id: 'unlimited_transactions', name: 'Transaksi Tak Terbatas', free: '50/bulan', pro: 'Unlimited', icon: '♾️' },
  { id: 'unlimited_goals', name: 'Target Tabungan', free: '3 target', pro: 'Unlimited', icon: '🎯' },
  { id: 'export_formats', name: 'Export Data', free: 'CSV saja', pro: 'CSV + XLSX + PDF', icon: '📤' },
  { id: 'analytics_history', name: 'Riwayat Analitik', free: '1 bulan', pro: '12 bulan', icon: '📊' },
  { id: 'multi_parent', name: 'Multiple Orang Tua', free: '1 orang tua', pro: 'Unlimited', icon: '👨‍👩‍👧' },
  { id: 'all_budget_cats', name: 'Budget Kategori', free: '3 kategori', pro: 'Semua kategori', icon: '💰' },
  { id: 'custom_categories', name: 'Kategori Custom', free: '—', pro: 'Unlimited', icon: '✏️' },
  { id: 'smart_insights', name: 'Smart Insights Harian', free: '—', pro: '✅ Setiap hari', icon: '💡' },
  { id: 'achievements', name: 'System Achievement', free: '—', pro: '✅ Penuh', icon: '🏆' },
  { id: 'priority_support', name: 'Priority Support', free: '—', pro: '✅ 24 jam', icon: '🎧' },
];

export const getSubscriptionInfo = async (req: AuthRequest, res: Response) => {
  return successResponse(res, {
    currentPlan: 'FREE', // TODO: fetch from DB when payment integrated
    freeLimits: FREE_LIMITS,
    proLimits: PRO_LIMITS,
    features: PRO_FEATURES,
    pricing: {
      monthly: 29000,
      yearly: 249000,
      currency: 'IDR',
      yearlyDiscount: 28,
    }
  });
};
