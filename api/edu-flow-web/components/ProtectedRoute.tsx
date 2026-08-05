// edu-flow-web/components/ProtectedRoute.tsx
'use client';

import { ReactNode, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth.store';
import { usePermissions } from '@/hooks/usePermissions';
import { ModuleType, ActionType } from '@/lib/permissions';

interface ProtectedRouteProps {
  module: ModuleType;
  action?: ActionType;
  fallback?: ReactNode;
  children: ReactNode;
}

export function ProtectedRoute({
  module,
  action = 'view',
  fallback,
  children,
}: ProtectedRouteProps) {
  const router = useRouter();
  const { user, isAuthenticated } = useAuthStore();
  const { hasPermission, loading } = usePermissions();

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      router.push('/auth/login');
    }
  }, [isAuthenticated, loading, router]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0e1a] flex items-center justify-center">
        <div className="text-center">
          <div className="w-10 h-10 border-2 border-cyan-500/30 border-t-cyan-400 rounded-full animate-spin mx-auto" />
          <p className="text-gray-400 mt-4 text-sm">Ruxsatlar tekshirilmoqda...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  if (!hasPermission(module, action)) {
    if (fallback) return <>{fallback}</>;
    router.push('/dashboard');
    return null;
  }

  return <>{children}</>;
}