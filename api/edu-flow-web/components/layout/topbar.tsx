'use client';
import { useAuthStore } from '@/store/auth.store';

export default function Topbar() {
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);

  return (
    <header
      style={{
        width: '100%',
        background: 'rgba(11, 17, 32, 0.7)',
        backdropFilter: 'blur(12px)',
        borderBottom: '1px solid var(--border-subtle)',
        padding: '14px 24px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
      }}
    >
      <div style={{ fontSize: 14, color: 'var(--foreground-muted)' }}>
        Welcome back 👋
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <div style={{ fontSize: 14, fontWeight: 500, color: 'var(--foreground)' }}>
          {user?.firstName} {user?.lastName}
        </div>

        <div
          style={{
            fontSize: 11,
            fontWeight: 600,
            color: '#22d3ee',
            background: 'rgba(34, 211, 238, 0.1)',
            padding: '4px 10px',
            borderRadius: 999,
            letterSpacing: '0.03em',
          }}
        >
          {user?.role}
        </div>

        <button
          onClick={logout}
          style={{
            padding: '8px 16px',
            background: 'linear-gradient(145deg, #ef4444, #b91c1c)',
            color: '#ffffff',
            border: 'none',
            borderRadius: 8,
            fontSize: 13,
            fontWeight: 600,
            cursor: 'pointer',
            boxShadow: '0 2px 8px rgba(239, 68, 68, 0.3)',
            transition: 'transform 0.15s ease',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-1px)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
          }}
        >
          Logout
        </button>
      </div>
    </header>
  );
}