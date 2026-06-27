'use client';

import { useEffect } from 'react';
import { authService } from '@/services/auth.service';
import { useAuthStore } from '@/store/auth.store';
import AppThemeProvider from '@/providers/theme-provider';

export default function Providers({
  children,
}: {
  children: React.ReactNode;
}) {
  const setUser = useAuthStore((s) => s.setUser);
  const setLoading = useAuthStore((s) => s.setLoading);

  useEffect(() => {
    const init = async () => {
      try {
        const user = await authService.me();
        setUser(user as any);
      } catch {
        setLoading(false);
      } finally {
        setLoading(false);
      }
    };

    init();
  }, []);

  return (
    <AppThemeProvider>
      {children}
    </AppThemeProvider>
  );
}