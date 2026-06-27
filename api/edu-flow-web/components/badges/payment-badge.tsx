interface Props {
  method: string;
}

export default function PaymentBadge({
  method,
}: Props) {
  return (
    <span
      className="
      rounded-full
      bg-blue-500
      px-3
      py-1
      text-sm
      text-white
      "
    >
      {method}
    </span>
  );
}