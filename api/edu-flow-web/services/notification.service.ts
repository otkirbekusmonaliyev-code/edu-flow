import { api } from '@/lib/api';

export const notificationService = {
  getAll: async () => {
    const res = await api.get('/notifications');
    return res.data;
  },

  markAsRead: async (id: string) => {
    const res = await api.patch(`/notifications/${id}`);
    return res.data;
  },
};