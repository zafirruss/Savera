import api from './api';

export const savingGoalService = {
  getAll: () => api.get('/saving-goals'),
  create: (data: any) => api.post('/saving-goals', data),
  update: (id: string, data: any) => api.put(`/saving-goals/${id}`, data),
  delete: (id: string) => api.delete(`/saving-goals/${id}`),
};
