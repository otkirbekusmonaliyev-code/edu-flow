'use client';

interface Props {
  open: boolean;

  title: string;

  onClose: () => void;

  onConfirm: () => void;
}

export default function ConfirmModal({
  open,
  title,
  onClose,
  onConfirm,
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
        bg-white
        rounded-xl
        p-6
        "
      >

        <h2 className="text-xl font-bold">
          {title}
        </h2>

        <div className="flex gap-3 mt-5">

          <button
            onClick={onClose}
            className="
            border
            rounded-xl
            px-4
            py-2
            "
          >
            Cancel
          </button>

          <button
            onClick={onConfirm}
            className="
            bg-blue-600
            rounded-xl
            px-4
            py-2
            text-white
            "
          >
            Confirm
          </button>

        </div>

      </div>

    </div>
  );
}