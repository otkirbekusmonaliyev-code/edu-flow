// edu-flow-web/components/PermissionGuard.tsx
'use client';

import { ReactNode } from 'react';
import { usePermissions } from '@/hooks/usePermissions';
import { ModuleType, ActionType } from '@/lib/permissions';

interface PermissionGuardProps {
  module: ModuleType;
  action?: ActionType;
  fallback?: ReactNode;
  children: ReactNode;
}

export function PermissionGuard({
  module,
  action = 'view',
  fallback,
  children,
}: PermissionGuardProps) {
  const { hasPermission, loading } = usePermissions();

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="w-8 h-8 border-2 border-cyan-500/30 border-t-cyan-400 rounded-full animate-spin" />
      </div>
    );
  }

  if (!hasPermission(module, action)) {
    return fallback || (
      <div className="flex flex-col items-center justify-center p-12 text-center">
        <div className="text-6xl mb-4">🔒</div>
        <h3 className="text-xl font-semibold text-white mb-2">Ruxsat yo'q</h3>
        <p className="text-gray-400 text-sm">Sizda bu bo'limni ko'rish uchun ruxsat mavjud emas</p>
      </div>
    );
  }

  return <>{children}</>;
}