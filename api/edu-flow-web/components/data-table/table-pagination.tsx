'use client';

interface Props {
  currentPage: number;
  totalPages: number;

  previousPage: () => void;

  nextPage: () => void;
}

export default function TablePagination({
  currentPage,
  totalPages,
  previousPage,
  nextPage,
}: Props) {
  return (
    <div className="flex gap-3 mt-5">

      <button
        onClick={previousPage}
        className="
        border
        rounded-xl
        px-4
        py-2
        "
      >
        Previous
      </button>

      <span>
        {currentPage} / {totalPages}
      </span>

      <button
        onClick={nextPage}
        className="
        border
        rounded-xl
        px-4
        py-2
        "
      >
        Next
      </button>

    </div>
  );
}