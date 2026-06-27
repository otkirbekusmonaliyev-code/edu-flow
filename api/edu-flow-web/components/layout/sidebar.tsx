'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuthStore } from '@/store/auth.store';
import type { Role } from '@/types/role.types';

interface MenuItem {
  href: string;
  label: string;
  roles: Role[];
}

export default function Sidebar() {
  const pathname = usePathname();
  const user = useAuthStore((s) => s.user);

  const menu: MenuItem[] = [
    { href: '/dashboard', label: 'Dashboard', roles: ['SUPER_ADMIN', 'ADMIN', 'TEACHER', 'ACCOUNTANT'] },
    { href: '/dashboard/students', label: 'Students', roles: ['SUPER_ADMIN', 'ADMIN', 'TEACHER'] },
    { href: '/dashboard/teachers', label: 'Teachers', roles: ['SUPER_ADMIN', 'ADMIN'] },
    { href: '/dashboard/courses', label: 'Courses', roles: ['SUPER_ADMIN', 'ADMIN'] },
    { href: '/dashboard/groups', label: 'Groups', roles: ['SUPER_ADMIN', 'ADMIN', 'TEACHER'] },
    // Teacher test joylaydi, Super_admin hamma testlarni ko‘radi.
    { href: '/dashboard/tests', label: 'Tests', roles: ['SUPER_ADMIN', 'ADMIN', 'TEACHER'] },
    { href: '/dashboard/payments', label: 'Payments', roles: ['SUPER_ADMIN', 'ADMIN', 'ACCOUNTANT'] },
    { href: '/dashboard/users', label: 'Users', roles: ['SUPER_ADMIN', 'ADMIN'] },
  ];

  if (!user) return null;

  return (
    <aside
      className="hidden md:block"
      style={{
        width: 256,
        minHeight: '100vh',
        background: 'linear-gradient(180deg, #0b1120 0%, #070a14 100%)',
        borderRight: '1px solid var(--border-subtle)',
      }}
    >
      <div
        style={{
          padding: '20px 18px',
          borderBottom: '1px solid var(--border-subtle)',
        }}
      >
        <span
          className="glow-text-blue"
          style={{ fontSize: 19, fontWeight: 700, letterSpacing: '-0.01em' }}
        >
          CRM System
        </span>
      </div>

      <nav style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 4 }}>
        {menu
          .filter((item) => item.roles.includes(user.role))
          .map((item) => {
            const active = pathname === item.href;

            return (
              <Link
                key={item.href}
                href={item.href}
                style={{
                  display: 'block',
                  padding: '10px 14px',
                  borderRadius: 10,
                  fontSize: 14,
                  fontWeight: 500,
                  textDecoration: 'none',
                  transition: 'all 0.2s ease',
                  ...(active
                    ? {
                        background: 'linear-gradient(145deg, #3b82f6, #1d4ed8)',
                        color: '#ffffff',
                        boxShadow:
                          '0 2px 4px rgba(59, 130, 246, 0.3), 0 8px 16px rgba(59, 130, 246, 0.25)',
                      }
                    : {
                        color: 'var(--foreground-muted)',
                        background: 'transparent',
                      }),
                }}
                onMouseEnter={(e) => {
                  if (!active) {
                    e.currentTarget.style.background = 'rgba(59, 130, 246, 0.08)';
                    e.currentTarget.style.color = '#f8fafc';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!active) {
                    e.currentTarget.style.background = 'transparent';
                    e.currentTarget.style.color = 'var(--foreground-muted)';
                  }
                }}
              >
                {item.label}
              </Link>
            );
          })}
      </nav>
    </aside>
  );
}