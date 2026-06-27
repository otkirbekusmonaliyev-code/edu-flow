'use client';

interface Props {
  open: boolean;

  children: React.ReactNode;

  onClose: () => void;
}

export default function BaseModal({
  open,
  children,
  onClose,
}: Props) {
  if (!open) return null;

  return (
    <div
      className="
      fixed
      inset-0
      flex
      items-center
      justify-center
      bg-black/50
      "
    >
      <div
        className="
        rounded-xl
        bg-white
        p-6
        min-w-[500px]
        "
      >
        <button
          onClick={onClose}
          className="mb-5"
        >
          Close
        </button>

        {children}

      </div>

    </div>
  );
}