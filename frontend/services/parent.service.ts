import api from './api';

export const parentService = {
  getStudents: () => api.get('/parent/students'),
  getStudentDashboard: (studentId: string) => api.get(`/parent/students/${studentId}/dashboard`),
};
