'use client';

interface StudentFilterProps {
  status: string;
  setStatus: (status: string) => void;
}

export default function StudentFilter({
  status,
  setStatus,
}: StudentFilterProps) {
  return (
    <select
      value={status}
      onChange={(e) =>
        setStatus(e.target.value)
      }
      className="
      rounded-xl
      border
      p-3
      "
    >
      <option value="">
        All
      </option>

      <option value="ACTIVE">
        ACTIVE
      </option>

      <option value="FROZEN">
        FROZEN
      </option>

      <option value="LEFT">
        LEFT
      </option>

      <option value="GRADUATED">
        GRADUATED
      </option>
    </select>
  );
}