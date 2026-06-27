import { api } from '@/lib/api';

class DashboardService {
  async getStats() {
    const res = await api.get('/dashboard/stats');
    return res.data;
  }
}

export const dashboardService = new DashboardService();