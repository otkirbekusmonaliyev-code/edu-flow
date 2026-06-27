'use client';

import { ReactNode } from 'react';
import { useAuthStore } from '@/store/auth.store';

interface Props {
  children: ReactNode;
  allowedRoles: string[];
}

export default function RoleGuard({
  children,
  allowedRoles,
}: Props) {
  const user = useAuthStore((s) => s.user);

  if (!user) return null;

  if (!allowedRoles.includes(user.role)) {
    return (
      <div className="p-6 text-red-600 font-semibold">
        Access Denied 🚫
      </div>
    );
  }

  return <>{children}</>;
}