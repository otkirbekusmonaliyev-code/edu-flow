'use client';

import { useEffect } from 'react';
import { useAuthStore } from '@/store/auth.store';
import { Role } from '@/types/role.types';

interface Props {
  children: React.ReactNode;
  allowedRoles: Role[];
}

export default function ProtectedRoute({
  children,
  allowedRoles,
}: Props) {
  const { user } = useAuthStore();

  useEffect(() => {
    if (!user) {
      window.location.href = '/login';
    }
  }, [user]);

  if (!user) return null;

  if (!allowedRoles.includes(user.role)) {
    return (
      <div className="p-10 text-red-600 font-bold">
        Access Denied 🚫
      </div>
    );
  }

  return <>{children}</>;
}