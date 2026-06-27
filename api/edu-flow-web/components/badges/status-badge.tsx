interface Props {
  status: string;
}

export default function StatusBadge({
  status,
}: Props) {
  const color =
    status === 'ACTIVE'
      ? 'bg-green-500'
      : status === 'FROZEN'
      ? 'bg-yellow-500'
      : 'bg-red-500';

  return (
    <span
      className={`
      rounded-full
      px-3
      py-1
      text-sm
      text-white
      ${color}
      `}
    >
      {status}
    </span>
  );
}