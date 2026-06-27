'use client';

interface ConfirmDialogProps {
  title?: string;
  description?: string;
  onConfirm: () => void;
}

export default function ConfirmDialog({
  title = 'Are you sure?',
  description = 'This action cannot be undone.',
  onConfirm,
}: ConfirmDialogProps) {
  return (
    <div className="rounded-xl border bg-white p-6 shadow">

      <h2 className="text-xl font-bold">
        {title}
      </h2>

      <p className="mt-2 text-gray-500">
        {description}
      </p>

      <div className="mt-5 flex gap-3">

        <button
          className="rounded-lg bg-red-600 px-4 py-2 text-white"
          onClick={onConfirm}
        >
          Delete
        </button>

      </div>

    </div>
  );
}