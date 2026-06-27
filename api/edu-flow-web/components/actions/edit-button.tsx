'use client';

import Link from 'next/link';

interface EditButtonProps {
  href: string;
}

export default function EditButton({
  href,
}: EditButtonProps) {
  return (
    <Link
      href={href}
      className="
      rounded-lg
      bg-blue-600
      px-3
      py-2
      text-white
      hover:bg-blue-700
      "
    >
      Edit
    </Link>
  );
}