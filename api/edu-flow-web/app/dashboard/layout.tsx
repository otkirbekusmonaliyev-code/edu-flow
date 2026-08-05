// edu-flow-web/app/dashboard/layout.tsx
'use client';

import { ReactNode, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth.store';
import { usePermission } from '@/hooks/usePermissions';
import Sidebar from '@/components/layout/sidebar';
import Topbar from '@/components/layout/topbar';

interface DashboardLayoutProps {
  children: ReactNode;
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  const router = useRouter();
  const { user, isAuthenticated, loading, getToken, initialize, logout } = useAuthStore();
  const { hasPermission: canViewDashboard, loading: permissionLoading } = usePermission('Dashboard', 'view');
  const [isLoading, setIsLoading] = useState(true);
  const [authChecked, setAuthChecked] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const init = async () => {
      console.log('🔍 DashboardLayout initializing...');
      initialize();

      const token = getToken();
      console.log('🔑 Token:', token ? '✅ Bor' : '❌ Yo\'q');

      if (!token) {
        console.log('🔒 No token, redirecting to login');
        if (isMounted) {
          router.replace('/auth/login');
          setIsLoading(false);
          setAuthChecked(true);
        }
        return;
      }

      // Auth ni tekshirish
      if (!user) {
        // User ma'lumotlarini olish
        try {
          const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api'}/auth/me`, {
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json',
            },
          });
          if (res.ok) {
            const data = await res.json();
            const userData = data.data || data;
            // Store ga user ma'lumotlarini saqlash
            // useAuthStore.getState().setUser(userData);
          }
        } catch (error) {
          console.error('❌ Error fetching user:', error);
        }
      }

      if (isMounted) {
        setIsLoading(false);
        setAuthChecked(true);
      }
    };

    init();

    return () => {
      isMounted = false;
    };
  }, []);

  // ── Dashboard ruxsatini tekshirish ──
  useEffect(() => {
    if (!authChecked || isLoading || permissionLoading) return;

    console.log('🔐 Dashboard permission:', canViewDashboard);

    if (!canViewDashboard) {
      console.log('🔒 No permission to view dashboard');
      logout();
      router.replace('/auth/login');
    }
  }, [authChecked, isLoading, permissionLoading, canViewDashboard, router, logout]);

  // ── Auth state o'zgarganda tekshirish ──
  useEffect(() => {
    if (!authChecked) return;

    const token = getToken();
    console.log('🔑 Auth re-check:', token ? '✅ Bor' : '❌ Yo\'q');
    console.log('👤 User:', user ? '✅ Bor' : '❌ Yo\'q');

    if (!token || !user) {
      console.log('🔒 Auth lost, redirecting to login');
      router.replace('/auth/login');
    }
  }, [authChecked, user, isAuthenticated, router, getToken]);

  // ── Loading State ──
  if (isLoading || loading || permissionLoading) {
    return (
      <div className="min-h-screen bg-[#060b14] flex items-center justify-center">
        <div className="relative">
          <div className="w-16 h-16 border-4 border-cyan-500/20 border-t-cyan-400 rounded-full animate-spin shadow-[0_0_30px_rgba(0,245,255,0.1)]" />
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-8 h-8 border-4 border-purple-500/20 border-t-purple-400 rounded-full animate-spin animation-delay-150" />
          </div>
          <p className="text-gray-400 text-sm font-mono mt-4 text-center animate-pulse">
            Yuklanmoqda...
          </p>
        </div>
      </div>
    );
  }

  // ── Ruxsat yo'q bo'lsa ──
  if (!canViewDashboard) {
    return null;
  }

  // ── Auth valid bo'lmasa ──
  if (!authChecked || !user || !isAuthenticated) {
    return null;
  }

  return (
    <div className="flex h-screen bg-[#060b14] overflow-hidden">
      <div className="relative z-40 flex-shrink-0 h-full">
        <Sidebar />
      </div>

      <div className="flex-1 flex flex-col overflow-hidden relative">
        <div className="sticky top-0 z-50 flex-shrink-0">
          <Topbar />
        </div>
        <main className="flex-1 overflow-y-auto p-6 bg-gradient-to-br from-[#060b14] via-[#0a0f1f] to-[#060b14]">
          {children}
        </main>
      </div>
    </div>
  );
}