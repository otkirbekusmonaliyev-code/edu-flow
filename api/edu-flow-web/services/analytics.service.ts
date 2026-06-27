import { api } from '@/lib/api';
import { AnalyticsData } from '@/types/analytics.types';

class AnalyticsService {
  async getAnalytics(): Promise<AnalyticsData> {
    const { data } = await api.get('/analytics');
    return data;
  }
}

export const analyticsService = new AnalyticsService();