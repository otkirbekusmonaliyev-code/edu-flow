import { create } from 'zustand';

export interface Notification {
  id: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

interface NotificationState {
  notifications: Notification[];

  setNotifications: (data: Notification[]) => void;

  addNotification: (item: Notification) => void;

  markAsRead: (id: string) => void;

  clearAll: () => void;
}

export const useNotificationStore =
  create<NotificationState>((set) => ({
    notifications: [],

    setNotifications: (data) =>
      set({ notifications: data }),

    addNotification: (item) =>
      set((state) => ({
        notifications: [item, ...state.notifications],
      })),

    markAsRead: (id) =>
      set((state) => ({
        notifications: state.notifications.map((n) =>
          n.id === id ? { ...n, isRead: true } : n,
        ),
      })),

    clearAll: () =>
      set({ notifications: [] }),
  }));