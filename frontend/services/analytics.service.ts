import api from './api';

export const analyticsService = {
  getDashboard: () => api.get('/analytics/dashboard'),
  getMonthly: (year?: number) => api.get('/analytics/monthly', { params: { year } }),
  getCategory: (month?: number, year?: number) => api.get('/analytics/category', { params: { month, year } }),
  getDaily: (month?: number, year?: number) => api.get('/analytics/daily', { params: { month, year } }),
  getInsights: () => api.get('/analytics/insights'),
};
