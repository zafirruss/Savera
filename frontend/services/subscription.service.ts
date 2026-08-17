import api from './api';
export const subscriptionService = {
  getInfo: () => api.get('/subscription'),
};
