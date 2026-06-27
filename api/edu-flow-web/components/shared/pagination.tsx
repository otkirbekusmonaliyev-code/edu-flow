interface PaginationProps {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
}

export default function Pagination({
  page,
  totalPages,
  onChange,
}: PaginationProps) {
  return (
    <div className="mt-5 flex gap-2">

      <button
        disabled={page === 1}
        onClick={() => onChange(page - 1)}
        className="rounded border px-4 py-2"
      >
        Previous
      </button>

      <span className="flex items-center">
        {page} / {totalPages}
      </span>

      <button
        disabled={page === totalPages}
        onClick={() => onChange(page + 1)}
        className="rounded border px-4 py-2"
      >
        Next
      </button>

    </div>
  );
}