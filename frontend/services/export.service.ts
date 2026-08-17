import api from './api';

export const exportService = {
  exportTransactions: (format: 'xlsx' | 'csv', params?: any) => 
    api.get('/export/transactions', { params: { format, ...params }, responseType: 'blob' }),
};
