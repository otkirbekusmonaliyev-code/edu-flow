'use client';

import ThemeToggle from '@/components/theme/theme-toggle';

import NotificationBell from '@/components/notifications/notification-bell';

import { useAuthStore } from '@/store/auth.store';

import { logout } from '@/lib/logout';

export default function Header() {
  const user = useAuthStore((s) => s.user);

  return (
    <header className="flex items-center justify-between border-b px-6 py-4 bg-white">

      {/* LEFT */}
      <h1 className="text-xl font-bold">
        EduFlow LMS
      </h1>

      {/* RIGHT */}
      <div className="flex items-center gap-4">

        <ThemeToggle />

        <NotificationBell />

        <div className="text-sm">
          {user?.email}
        </div>

        <button
          onClick={logout}
          className="bg-red-500 text-white px-3 py-2 rounded-xl"
        >
          Logout
        </button>

      </div>

    </header>
  );
}