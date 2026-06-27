'use client';
import { ReactNode } from 'react';
import AuthGuard from '@/components/auth/auth-guard';
import Sidebar from '@/components/layout/sidebar';
import Topbar from '@/components/layout/topbar';

interface Props {
  children: ReactNode;
}

export default function DashboardLayout({ children }: Props) {
  return (
    <AuthGuard>
      <div style={{ minHeight: '100vh', display: 'flex' }}>
        <Sidebar />

        <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
          <Topbar />

          <main style={{ flex: 1 }}>{children}</main>
        </div>
      </div>
    </AuthGuard>
  );
}