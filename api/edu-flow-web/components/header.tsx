'use client';

import { useAuthStore } from '@/store/auth.store';
import { logout } from '@/lib/logout';

export default function Header() {
  const user = useAuthStore((state) => state.user);

  return (
    <header className="flex items-center justify-between rounded-xl bg-white p-4 shadow">

      <div>
        <h1 className="text-2xl font-bold">
          Dashboard
        </h1>

        <p className="text-gray-500">
          Welcome, {user?.firstName}
        </p>
      </div>

      <button
        onClick={logout}
        className="rounded-lg bg-red-500 px-4 py-2 text-white"
      >
        Logout
      </button>

    </header>
  );
}