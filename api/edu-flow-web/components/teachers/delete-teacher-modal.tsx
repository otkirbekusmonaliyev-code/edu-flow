'use client';

import { Teacher } from '@/types/teacher.types';

interface Props {
  teacher: Teacher | null;
  onClose: () => void;
  onConfirm: () => void;
}

export default function DeleteTeacherModal({
  teacher,
  onClose,
  onConfirm,
}: Props) {
  if (!teacher) {
    return null;
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">

        <h2 className="text-2xl font-bold">
          Delete Teacher
        </h2>

        <p className="mt-4 text-gray-600">
          Are you sure you want to delete

          <span className="font-semibold">
            {' '}
            {teacher.firstName} {teacher.lastName}
          </span>

          ?
        </p>

        <div className="flex justify-end gap-3 mt-8">

          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl border hover:bg-gray-100"
          >
            Cancel
          </button>

          <button
            onClick={onConfirm}
            className="px-5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white"
          >
            Delete
          </button>

        </div>

      </div>
    </div>
  );
}