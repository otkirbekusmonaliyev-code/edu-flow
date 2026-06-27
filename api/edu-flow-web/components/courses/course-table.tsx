'use client';

import { Course } from '@/types/course.types';

interface Props {
  courses: Course[];
  onEdit: (course: Course) => void;
  onDelete: (id: string) => void;
}

export default function CourseTable({
  courses,
  onEdit,
  onDelete,
}: Props) {
  if (!courses.length) {
    return (
      <div className="bg-white p-8 rounded-xl text-center">
        <h2 className="font-semibold">No courses found</h2>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow overflow-x-auto">
      <table className="w-full">

        <thead className="bg-gray-100">
          <tr>
            <th className="p-4 text-left">Name</th>
            <th className="p-4 text-left">Duration</th>
            <th className="p-4 text-left">Price</th>
            <th className="p-4 text-center">Actions</th>
          </tr>
        </thead>

        <tbody>
          {courses.map((c) => (
            <tr key={c.id} className="border-b">
              <td className="p-4 font-medium">{c.name}</td>

              <td className="p-4">{c.duration} months</td>

              <td className="p-4">${c.price}</td>

              <td className="p-4 text-center space-x-2">
                <button
                  onClick={() => onEdit(c)}
                  className="px-3 py-1 bg-blue-600 text-white rounded"
                >
                  Edit
                </button>

                <button
                  onClick={() => onDelete(c.id)}
                  className="px-3 py-1 bg-red-600 text-white rounded"
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>

      </table>
    </div>
  );
}