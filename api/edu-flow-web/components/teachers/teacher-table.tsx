'use client';

import { Teacher } from '@/types/teacher.types';

interface Props {
  teachers: Teacher[];

  onEdit: (
    teacher: Teacher,
  ) => void;

  onDelete: (
    id: string,
  ) => void;
}

export default function TeacherTable({
  teachers,
  onEdit,
  onDelete,
}: Props) {
  return (
    <div className="overflow-x-auto rounded-2xl bg-white shadow">

      <table className="w-full">

        <thead className="bg-gray-100">

          <tr>

            <th className="px-6 py-4 text-left">
              First Name
            </th>

            <th className="px-6 py-4 text-left">
              Last Name
            </th>

            <th className="px-6 py-4 text-left">
              Phone
            </th>

            <th className="px-6 py-4 text-left">
              Speciality
            </th>

            <th className="px-6 py-4 text-left">
              Salary
            </th>

            <th className="px-6 py-4 text-center">
              Actions
            </th>

          </tr>

        </thead>

        <tbody>

          {teachers.map(
            (teacher) => (
              <tr
                key={teacher.id}
                className="border-b"
              >

                <td className="px-6 py-4">
                  {teacher.firstName}
                </td>

                <td className="px-6 py-4">
                  {teacher.lastName}
                </td>

                <td className="px-6 py-4">
                  {teacher.phone}
                </td>

                <td className="px-6 py-4">
                  {teacher.speciality}
                </td>

                <td className="px-6 py-4">
                  {teacher.salaryAmount}
                </td>

                <td className="px-6 py-4">

                  <div className="flex justify-center gap-3">

                    <button
                      onClick={() =>
                        onEdit(
                          teacher,
                        )
                      }
                      className="
                        rounded-lg
                        bg-blue-600
                        px-4
                        py-2
                        text-white
                      "
                    >
                      Edit
                    </button>

                    <button
                      onClick={() =>
                        onDelete(
                          teacher.id,
                        )
                      }
                      className="
                        rounded-lg
                        bg-red-600
                        px-4
                        py-2
                        text-white
                      "
                    >
                      Delete
                    </button>

                  </div>

                </td>

              </tr>
            ),
          )}

        </tbody>

      </table>

    </div>
  );
}