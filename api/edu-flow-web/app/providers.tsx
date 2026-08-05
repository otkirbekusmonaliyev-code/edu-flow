// edu-flow-web/app/providers.tsx
'use client';

import { useEffect, useRef } from 'react';
import { useAuthStore } from '@/store/auth.store';

export default function Providers({
  children,
}: {
  children: React.ReactNode;
}) {
  const { initialize, setLoading, getToken, fetchUser, user, isAuthenticated } = useAuthStore();
  const initialized = useRef(false);

  useEffect(() => {
    // Faqat bir marta chaqirilsin
    if (initialized.current) return;
    initialized.current = true;

    const init = async () => {
      console.log('🔐 Providers - initializing...');
      
      // 1. Initialize - localStorage dan token o'qish
      initialize();
      
      // 2. Token ni tekshirish
      const token = getToken();
      console.log('🔐 Providers - token:', token ? '✅ Bor' : '❌ Yo\'q');

      if (!token) {
        console.log('🔐 Providers - no token, setting loading false');
        setLoading(false);
        return;
      }

      // 3. Token bor, user ma'lumotlarini olish
      try {
        console.log('🔐 Providers - fetching user...');
        await fetchUser();
        console.log('✅ Providers - user fetched successfully');
      } catch (error) {
        console.error('❌ Providers error:', error);
        try {
          localStorage.removeItem('accessToken');
        } catch (e) {}
        setLoading(false);
      }
    };

    init();
  }, []);

  return <>{children}</>;
}