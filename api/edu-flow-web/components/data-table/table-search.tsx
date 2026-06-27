'use client';

interface TableSearchProps {
  value: string;
  onChange: (value: string) => void;
}

export default function TableSearch({
  value,
  onChange,
}: TableSearchProps) {
  return (
    <input
      value={value}
      onChange={(e) =>
        onChange(e.target.value)
      }
      placeholder="Search..."
      className="
      w-full
      rounded-xl
      border
      p-3
      outline-none
      "
    />
  );
}