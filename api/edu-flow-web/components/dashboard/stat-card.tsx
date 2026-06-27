interface Props {
  title: string;
  value: string | number;
  accent?: 'blue' | 'aqua' | 'green';
  icon?: React.ReactNode;
}

const accentStyles = {
  blue: {
    iconBg: 'rgba(59, 130, 246, 0.12)',
    iconColor: '#60a5fa',
    glowColor: 'rgba(59, 130, 246, 0.18)',
  },
  aqua: {
    iconBg: 'rgba(34, 211, 238, 0.12)',
    iconColor: '#22d3ee',
    glowColor: 'rgba(34, 211, 238, 0.18)',
  },
  green: {
    iconBg: 'rgba(52, 211, 153, 0.12)',
    iconColor: '#34d399',
    glowColor: 'rgba(52, 211, 153, 0.18)',
  },
};

export default function StatCard({
  title,
  value,
  accent = 'blue',
  icon,
}: Props) {
  const colors = accentStyles[accent];

  return (
    <div
      className="glass-card"
      style={{
        padding: '20px',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          position: 'absolute',
          top: -40,
          right: -40,
          width: 120,
          height: 120,
          borderRadius: '50%',
          background: colors.glowColor,
          filter: 'blur(30px)',
          pointerEvents: 'none',
        }}
      />

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 14,
          position: 'relative',
        }}
      >
        <span
          style={{
            fontSize: 13,
            fontWeight: 500,
            color: 'var(--foreground-muted)',
            letterSpacing: '0.02em',
          }}
        >
          {title}
        </span>

        {icon && (
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: 10,
              background: colors.iconBg,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: colors.iconColor,
            }}
          >
            {icon}
          </div>
        )}
      </div>

      <p
        style={{
          fontSize: 28,
          fontWeight: 700,
          color: 'var(--foreground)',
          margin: 0,
          letterSpacing: '-0.02em',
          position: 'relative',
        }}
      >
        {value}
      </p>
    </div>
  );
}