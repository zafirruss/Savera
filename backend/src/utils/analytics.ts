export function calculateFinancialStatus(
  balance: number, monthlyBudget: number, totalExpense: number,
  daysLeft: number, avgDailyExpense: number
): 'AMAN' | 'WASPADA' | 'KRITIS' {
  const projectedExpense = avgDailyExpense * daysLeft;
  const projectedBalance = balance - projectedExpense;
  const budgetUsage = monthlyBudget > 0 ? (totalExpense / monthlyBudget) * 100 : 0;
  if (projectedBalance < 0 || budgetUsage > 100) return 'KRITIS';
  if (projectedBalance < monthlyBudget * 0.2 || budgetUsage > 80) return 'WASPADA';
  return 'AMAN';
}

export function calculateBehaviorLabel(totalExpense: number, monthlyBudget: number): 'HEMAT' | 'NORMAL' | 'BOROS' {
  if (monthlyBudget === 0) return 'NORMAL';
  const ratio = totalExpense / monthlyBudget;
  if (ratio < 0.7) return 'HEMAT';
  if (ratio <= 1.0) return 'NORMAL';
  return 'BOROS';
}

export function predictEndBalance(currentBalance: number, avgDailyExpense: number, avgDailyIncome: number, daysLeft: number): number {
  const netDailyFlow = avgDailyIncome - avgDailyExpense;
  return currentBalance + (netDailyFlow * daysLeft);
}

export function getDaysLeftInMonth(): number {
  const now = new Date();
  const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  return lastDay.getDate() - now.getDate();
}

export function getDaysElapsedInMonth(): number {
  return new Date().getDate();
}
