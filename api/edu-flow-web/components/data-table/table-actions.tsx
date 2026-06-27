'use client';

import Link from 'next/link';

interface Props {
  editUrl: string;

  onDelete: () => void;
}

export default function TableActions({
  editUrl,
  onDelete,
}: Props) {
  return (
    <div className="flex gap-3">

      <Link
        href={editUrl}
        className="
        rounded-xl
        bg-blue-600
        px-3
        py-2
        text-white
        "
      >
        Edit
      </Link>

      <button
        onClick={onDelete}
        className="
        rounded-xl
        bg-red-600
        px-3
        py-2
        text-white
        "
      >
        Delete
      </button>

    </div>
  );
}