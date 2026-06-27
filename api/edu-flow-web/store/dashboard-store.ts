import { create } from 'zustand';
import { DashboardStats } from '@/types/dashboard.types';

interface DashboardState {
  stats: DashboardStats | null;

  setStats: (stats: DashboardStats) => void;
  clear: () => void;
}

export const useDashboardStore = create<DashboardState>((set) => ({
  stats: null,

  setStats: (stats) => set({ stats }),

  clear: () => set({ stats: null }),
}));