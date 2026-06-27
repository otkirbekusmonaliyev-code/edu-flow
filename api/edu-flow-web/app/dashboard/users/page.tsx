'use client';

import { useEffect, useMemo, useState } from 'react';

import { useAuthStore } from '@/store/auth.store';
import { useToast } from '@/hooks/use-toast';

export default function UsersPage() {
  const user = useAuthStore((s) => s.user);

  const {
    showToast,
    ToastComponent,
  } = useToast();

  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');

  // Hozircha demo: API hali Users endpointi bilan to'liq bog'lanmagan.
  const users = useMemo(
    () => [
      {
        id: 'u1',
        name: 'Super Admin',
        role: 'SUPER_ADMIN',
        phone: '+998 90 000 00 00',
      },
      {
        id: 'u2',
        name: 'Accountant',
        role: 'ACCOUNTANT',
        phone: '+998 90 111 11 11',
      },
      {
        id: 'u3',
        name: 'Teacher 1',
        role: 'TEACHER',
        phone: '+998 90 222 22 22',
      },
    ],
    [],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return users;

    return users.filter((u) => {
      return (
        u.name.toLowerCase().includes(q) ||
        u.role.toLowerCase().includes(q) ||
        u.phone.includes(q)
      );
    });
  }, [query, users]);

  useEffect(() => {
    // demo loading
    const t = setTimeout(() => {
      setLoading(false);
      showToast('Users loaded (demo)', 'success');
    }, 300);

    return () => clearTimeout(t);
  }, []);

  return (
    <div className="space-y-6">
      <ToastComponent />

      <div
        className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between"
      >
        <div>
          <h1 className="text-3xl font-bold">Users</h1>
          <p className="text-[13px] text-[var(--foreground-dim)] mt-2">
            Role bo‘yicha foydalanuvchilar ro‘yxati.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search..."
            className="border rounded-xl px-4 py-2"
            style={{ background: 'rgba(255,255,255,0.03)' }}
          />
        </div>
      </div>

      {loading ? (
        <div className="glass-card" style={{ padding: 20, color: 'var(--foreground-dim)' }}>
          Loading...
        </div>
      ) : (
        <div className="glass-card" style={{ padding: 16 }}>
          {filtered.length === 0 ? (
            <div style={{ color: 'var(--foreground-dim)', fontSize: 14 }}>
              Userlar topilmadi.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full" style={{ borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ textAlign: 'left' }}>
                    <th style={{ padding: '12px 10px', fontSize: 12, color: 'var(--foreground-dim)' }}>
                      Name
                    </th>
                    <th style={{ padding: '12px 10px', fontSize: 12, color: 'var(--foreground-dim)' }}>
                      Role
                    </th>
                    <th style={{ padding: '12px 10px', fontSize: 12, color: 'var(--foreground-dim)' }}>
                      Phone
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((u) => (
                    <tr key={u.id}>
                      <td style={{ padding: '12px 10px', fontWeight: 700 }}>{u.name}</td>
                      <td style={{ padding: '12px 10px' }}>{u.role}</td>
                      <td style={{ padding: '12px 10px' }}>{u.phone}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      <div className="glass-card" style={{ padding: 16, color: 'var(--foreground-dim)', fontSize: 13 }}>
        Eslatma: hozircha Users sahifasi demo data bilan.
        Keyingi bosqichda backend’dan real userlarni olib ulanadi.
      </div>
    </div>
  );
}

