'use client';

import Link from 'next/link';
import { useAuthStore } from '@/store/auth.store';

export default function Sidebar() {
  const user = useAuthStore((state) => state.user);

  const role = user?.role;

  return (
    <aside className="w-64 h-screen bg-slate-900 text-white p-5">

      <h1 className="text-2xl font-bold mb-8">
        EduFlow
      </h1>

      <nav className="flex flex-col gap-3">

        <Link href="/dashboard">
          Dashboard
        </Link>

        {(role === 'SUPER_ADMIN' ||
          role === 'OWNER' ||
          role === 'ADMIN') && (
          <>
            <Link href="/dashboard/students">
              Students
            </Link>

            <Link href="/dashboard/teachers">
              Teachers
            </Link>

            <Link href="/dashboard/courses">
              Courses
            </Link>

            <Link href="/dashboard/groups">
              Groups
            </Link>
          </>
        )}

        {(role === 'ADMIN' || role === 'ACCOUNTANT') && (
          <Link href="/dashboard/payments">
            Payments
          </Link>
        )}

        {role === 'TEACHER' && (
          <>
            <Link href="/dashboard/my-groups">
              My Groups
            </Link>

            <Link href="/dashboard/attendance">
              Attendance
            </Link>
          </>
        )}

        <Link href="/dashboard/reports">
          Reports
        </Link>
      </nav>
    </aside>
  );
}