'use client';

interface PaginationProps {
  page: number;
  totalPages: number;
  limit: number;

  onPrev: () => void;
  onNext: () => void;

  onLimitChange: (
    limit: number,
  ) => void;
}

export default function Pagination({
  page,
  totalPages,
  limit,
  onPrev,
  onNext,
  onLimitChange,
}: PaginationProps) {
  return (
    <div
      className="
        mt-6
        flex
        flex-col
        gap-4
        md:flex-row
        md:items-center
        md:justify-between
      "
    >
      <div className="flex items-center gap-3">
        <span className="text-sm text-gray-500">
          Rows per page
        </span>

        <select
          value={limit}
          onChange={(e) =>
            onLimitChange(
              Number(e.target.value),
            )
          }
          className="
            border
            rounded-xl
            px-3
            py-2
            outline-none
          "
        >
          <option value={10}>
            10
          </option>

          <option value={20}>
            20
          </option>

          <option value={50}>
            50
          </option>

          <option value={100}>
            100
          </option>
        </select>
      </div>

      <div className="flex items-center gap-4">
        <button
          onClick={onPrev}
          disabled={
            page === 1
          }
          className="
            px-4
            py-2
            border
            rounded-xl
            disabled:opacity-50
            hover:bg-gray-100
          "
        >
          Previous
        </button>

        <span className="font-medium">
          Page {page} of {totalPages}
        </span>

        <button
          onClick={onNext}
          disabled={
            page === totalPages ||
            totalPages === 0
          }
          className="
            px-4
            py-2
            border
            rounded-xl
            disabled:opacity-50
            hover:bg-gray-100
          "
        >
          Next
        </button>
      </div>
    </div>
  );
}