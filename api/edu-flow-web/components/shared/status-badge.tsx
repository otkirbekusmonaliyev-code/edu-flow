interface StatusBadgeProps {
  status: string;
}

export default function StatusBadge({
  status,
}: StatusBadgeProps) {
  const colors: Record<string, string> = {
    ACTIVE: 'bg-green-100 text-green-700',
    FROZEN: 'bg-yellow-100 text-yellow-700',
    LEFT: 'bg-red-100 text-red-700',
    GRADUATED: 'bg-blue-100 text-blue-700',
  };

  return (
    <span
      className={`
      rounded-lg
      px-3
      py-1
      text-sm
      font-medium
      ${colors[status] || 'bg-gray-100'}
      `}
    >
      {status}
    </span>
  );
}