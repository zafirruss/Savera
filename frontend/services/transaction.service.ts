import api from './api';

export const transactionService = {
  getAll: (params?: any) => api.get('/transactions', { params }),
  create: (data: any) => api.post('/transactions', data),
  delete: (id: string) => api.delete(`/transactions/${id}`),
};
