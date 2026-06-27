import { api } from '@/lib/api';

export const reportService = {
  getAll: async () => {
    const res = await api.get(
      '/reports',
    );

    return res.data;
  },
};