export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  avatar?: string;
  role: 'STUDENT' | 'PARENT' | 'ADMIN';
  isEmailVerified: boolean;
  isPhoneVerified: boolean;
  isOnboarded: boolean;
  university?: string;
  city?: string;
}

export interface Wallet {
  id: string;
  balance: number;
  monthlyAllowance: number;
  dailyBudget: number;
  monthlyBudget: number;
}

export interface Transaction {
  id: string;
  walletId: string;
  type: 'INCOME' | 'EXPENSE';
  amount: number;
  category?: TransactionCategory;
  customCategory?: string;
  source?: string;
  note?: string;
  transactionDate: string;
  remainingBalance: number;
  createdAt: string;
}

export type TransactionCategory = 
  'MAKAN' | 'MINUM' | 'TRANSPORT' | 'KOS' | 'KULIAH' | 
  'INTERNET' | 'BELANJA' | 'HIBURAN' | 'KESEHATAN' | 'LAINNYA';

export interface SavingGoal {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  deadline?: string;
  isCompleted: boolean;
  completedAt?: string;
  createdAt: string;
}

export interface Notification {
  id: string;
  type: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface DashboardAnalytics {
  balance: number;
  totalIncome: number;
  totalExpense: number;
  monthlyBudget: number;
  dailyBudget: number;
  avgDailyExpense: number;
  avgDailyIncome: number;
  predictedEndBalance: number;
  budgetUsagePercent: number;
  dailyBudgetUsagePercent: number;
  financialStatus: 'AMAN' | 'WASPADA' | 'KRITIS';
  behaviorLabel: 'HEMAT' | 'NORMAL' | 'BOROS';
  topCategory: string | null;
  daysLeft: number;
  daysElapsed: number;
  insights: string[];
}
