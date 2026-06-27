'use client';

import { useEffect } from 'react';
import { authService } from '@/services/auth.service';
import { useAuthStore } from '@/store/auth.store';

export function useAuth() {
  const { user, setUser, logout } = useAuthStore();

  useEffect(() => {
    const loadUser = async () => {
      try {
        const data = await authService.me();
        setUser(data);
      } catch {
        logout();
      }
    };

    loadUser();
  }, []);

  return {
    user,
    isAuthenticated: !!user,
    logout,
  };
}