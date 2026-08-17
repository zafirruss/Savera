import api from './api';

export const paymentService = {
  getMethods: () => api.get('/payment/methods'),
  createTopUp: (data: { amount: number; paymentChannel: string }) =>
    api.post('/payment/topup', data),
  createProUpgrade: (data: { planType: 'monthly' | 'yearly'; paymentChannel?: string }) =>
    api.post('/payment/upgrade-pro', data),
  getHistory: (params?: { page?: number; limit?: number; type?: string }) =>
    api.get('/payment/history', { params }),
  getDetail: (orderId: string) => api.get(`/payment/detail/${orderId}`),
  simulateSuccess: (orderId: string) => api.post(`/payment/simulate/${orderId}`),
};
