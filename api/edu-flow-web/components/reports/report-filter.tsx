'use client';

interface ReportFilterProps {
  value: string;

  onChange: (
    value: string,
  ) => void;
}

export default function ReportFilter({
  value,
  onChange,
}: ReportFilterProps) {
  return (
    <input
      className="
      w-full
      rounded-xl
      border
      p-3
      "
      placeholder="Search report..."
      value={value}
      onChange={(e) =>
        onChange(
          e.target.value,
        )
      }
    />
  );
}