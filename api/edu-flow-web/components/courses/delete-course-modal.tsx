'use client';

import { Course } from '@/types/course.types';

interface Props {
  course: Course;
  onConfirm: () => void;
  onCancel: () => void;
}

export default function DeleteCourseModal({
  course,
  onConfirm,
  onCancel,
}: Props) {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center">
      <div className="bg-white p-6 rounded-xl w-[400px]">
        <h2 className="text-xl font-bold">Delete Course</h2>

        <p className="mt-3 text-gray-600">
          Are you sure you want to delete <b>{course.name}</b>?
        </p>

        <div className="flex justify-end gap-2 mt-6">
          <button onClick={onCancel}>Cancel</button>
          <button
            onClick={onConfirm}
            className="bg-red-600 text-white px-3 py-1 rounded"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}