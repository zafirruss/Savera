import api from './api';

export const budgetService = {
  getAll: (params?: { month?: number; year?: number }) => api.get('/budgets', { params }),
  upsert: (data: { category: string; amount: number; month: number; year: number }) =>
    api.post('/budgets', data),
};
