'use client';

import { useEffect, ReactNode } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuthStore } from '@/store/auth.store';

interface Props {
  children: ReactNode;
}

export default function AuthGuard({ children }: Props) {
  const router   = useRouter();
  const pathname = usePathname();
  const user     = useAuthStore((s) => s.user);
  const loading  = useAuthStore((s) => s.loading);

  useEffect(() => {
    if (loading) return;

    if (!user) {
      // Login sahifasiga yo'naltiramiz (sikl bo'lmasligi uchun)
      if (!pathname.startsWith('/auth')) {
        router.replace('/auth/login');
      }
    }
  }, [user, loading, pathname]);

  // Loading — spinner ko'rsatamiz
  if (loading) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'var(--bg-0, #07090f)',
        flexDirection: 'column',
        gap: 16,
      }}>
        <div style={{
          width: 36,
          height: 36,
          border: '2.5px solid rgba(37,99,235,0.2)',
          borderTopColor: '#2563eb',
          borderRadius: '50%',
          animation: 'spin 0.7s linear infinite',
        }} />
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        <span style={{ fontSize: 13, color: 'var(--t3, #64748b)' }}>
          Yuklanmoqda...
        </span>
      </div>
    );
  }

  // User yo'q — hech narsa render qilmaymiz (redirect bo'ladi)
  if (!user) return null;

  return <>{children}</>;
}