import api from './api';

export const userService = {
  updateProfile: (data: { name?: string; phone?: string; university?: string; city?: string; timezone?: string }) =>
    api.put('/users/profile', data),
  changePassword: (data: { currentPassword: string; newPassword: string }) =>
    api.put('/users/password', data),
};
