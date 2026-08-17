import api from './api';

export const walletService = {
  get: () => api.get('/wallet'),
  updateSettings: (data: any) => api.put('/wallet/settings', data),
  completeOnboarding: (data: any) => api.post('/wallet/onboarding', data),
};
