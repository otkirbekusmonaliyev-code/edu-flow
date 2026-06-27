import { RecentPayment } from '@/types/dashboard.types';

interface Props {
  payments: RecentPayment[];
}

export default function RecentPayments({ payments }: Props) {
  return (
    <div className="glass-card" style={{ padding: '20px' }}>
      <h2
        style={{
          fontSize: 15,
          fontWeight: 600,
          color: 'var(--foreground)',
          marginBottom: 16,
        }}
      >
        Recent Payments
      </h2>

      {payments.length === 0 ? (
        <p
          style={{
            color: 'var(--foreground-dim)',
            fontSize: 14,
            textAlign: 'center',
            padding: '24px 0',
          }}
        >
          No recent payments
        </p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          {payments.map((p) => (
            <div
              key={p.id}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '12px 4px',
                borderBottom: '1px solid var(--border-subtle)',
              }}
            >
              <span
                className="glow-text-green"
                style={{ fontWeight: 600, fontSize: 15 }}
              >
                ${p.amount}
              </span>

              <span
                style={{
                  color: 'var(--foreground-dim)',
                  fontSize: 13,
                }}
              >
                {new Date(p.createdAt).toLocaleDateString()}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}