'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth.store';

export default function HomePage() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const loading = false;

  useEffect(() => {
    if (loading) return;

    if (user) {
      router.replace('/dashboard');
    } else {
      router.replace('/auth/login');
    }
  }, [user, loading, router]);

  return (
    <div className="h-screen flex items-center justify-center">
      <p className="text-gray-500">Loading...</p>
    </div>
  );
}