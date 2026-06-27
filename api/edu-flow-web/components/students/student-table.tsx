'use client';

import { useState } from 'react';

import { Student } from '@/store/student-store';

interface Props {
  students: Student[];
  onEdit: (student: Student) => void;
  onDelete: (id: string) => void;
}

export default function StudentTable({
  students,
  onEdit,
  onDelete,
}: Props) {
  const [studentToDelete, setStudentToDelete] =
    useState<Student | null>(null);

  const getStatusClass = (status?: string) => {
    switch (status) {
      case 'ACTIVE':
        return 'bg-green-100 text-green-700';

      case 'FROZEN':
        return 'bg-yellow-100 text-yellow-700';

      case 'LEFT':
        return 'bg-red-100 text-red-700';

      case 'GRADUATED':
        return 'bg-blue-100 text-blue-700';

      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  if (students.length === 0) {
    return (
      <div className="bg-white rounded-2xl shadow p-10 text-center">
        <h2 className="text-lg font-semibold text-gray-800">
          No students found
        </h2>

        <p className="mt-2 text-gray-500">
          There are currently no students to display.
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="overflow-x-auto bg-white rounded-2xl shadow">

        <table className="w-full">

          <thead className="bg-gray-100">

            <tr>

              <th className="px-6 py-4 text-left font-semibold">
                Name
              </th>

              <th className="px-6 py-4 text-left font-semibold">
                Phone
              </th>

              <th className="px-6 py-4 text-left font-semibold">
                Status
              </th>

              <th className="px-6 py-4 text-center font-semibold">
                Actions
              </th>

            </tr>

          </thead>

          <tbody>

            {students.map((student) => (
              <tr
                key={student.id}
                className="
                  border-b
                  hover:bg-gray-50
                  transition
                "
              >

                <td className="px-6 py-4">

                  <div className="font-medium text-gray-900">
                    {student.firstName}{' '}
                    {student.lastName}
                  </div>

                </td>

                <td className="px-6 py-4 text-gray-700">
                  {student.phone}
                </td>

                <td className="px-6 py-4">

                  <span
                    className={`
                      px-3
                      py-1
                      rounded-full
                      text-sm
                      font-medium
                      ${getStatusClass(student.status)}
                    `}
                  >
                    {student.status}
                  </span>

                </td>

                <td className="px-6 py-4">

                  <div className="flex justify-center gap-3">

                    <button
                      onClick={() => onEdit(student)}
                      className="
                        px-4
                        py-2
                        rounded-lg
                        bg-blue-600
                        hover:bg-blue-700
                        text-white
                        transition
                      "
                    >
                      Edit
                    </button>

                    <button
                      onClick={() =>
                        setStudentToDelete(student)
                      }
                      className="
                        px-4
                        py-2
                        rounded-lg
                        bg-red-600
                        hover:bg-red-700
                        text-white
                        transition
                      "
                    >
                      Delete
                    </button>

                  </div>

                </td>

              </tr>
            ))}

          </tbody>

        </table>

      </div>

      {/* DELETE MODAL */}

      {studentToDelete && (
        <div
          className="
            fixed
            inset-0
            bg-black/50
            flex
            items-center
            justify-center
            z-50
          "
        >

          <div
            className="
              bg-white
              rounded-2xl
              shadow-xl
              w-full
              max-w-md
              p-6
            "
          >

            <h2 className="text-xl font-bold">
              Delete Student
            </h2>

            <p className="mt-3 text-gray-600">

              Are you sure you want to delete

              <span className="font-semibold">
                {' '}
                {studentToDelete.firstName}{' '}
                {studentToDelete.lastName}
              </span>

              ?

            </p>

            <div className="flex justify-end gap-3 mt-8">

              <button
                onClick={() =>
                  setStudentToDelete(null)
                }
                className="
                  px-4
                  py-2
                  rounded-lg
                  border
                  hover:bg-gray-100
                "
              >
                Cancel
              </button>

              <button
                onClick={() => {
                  onDelete(studentToDelete.id);
                  setStudentToDelete(null);
                }}
                className="
                  px-4
                  py-2
                  rounded-lg
                  bg-red-600
                  hover:bg-red-700
                  text-white
                "
              >
                Delete
              </button>

            </div>

          </div>

        </div>
      )}
    </>
  );
}