'use client';

import { ReactNode } from 'react';
import { useAuthStore } from '@/store/auth.store';
import { Role } from '@/types/auth.types';

interface ProtectedProps {
  children: ReactNode;
  roles?: Role[];
}

export default function Protected({
  children,
  roles,
}: ProtectedProps) {
  const user = useAuthStore((state) => state.user);

  if (!user) {
    return (
      <div className="flex items-center justify-center h-screen">
        Loading...
      </div>
    );
  }

  if (roles && !roles.includes(user.role)) {
    return (
      <div className="flex items-center justify-center h-screen text-red-500">
        Access Denied
      </div>
    );
  }

  return <>{children}</>;
}