'use client';

import { useEffect } from 'react';
import { authService } from '@/services/auth.service';
import { useAuthStore } from '@/store/auth.store';

export default function AuthProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const setUser = useAuthStore((s) => s.setUser);

  useEffect(() => {
    const init = async () => {
      const token = localStorage.getItem('accessToken');

      if (!token) return;

      try {
        const user = await authService.me();
        setUser(user);
      } catch (err) {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
      }
    };

    init();
  }, [setUser]);

  return <>{children}</>;
}