'use client';

interface DeleteButtonProps {
  onDelete: () => void;
}

export default function DeleteButton({
  onDelete,
}: DeleteButtonProps) {
  return (
    <button
      onClick={onDelete}
      className="
      rounded-lg
      bg-red-600
      px-3
      py-2
      text-white
      hover:bg-red-700
      "
    >
      Delete
    </button>
  );
}