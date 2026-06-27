'use client';

export default function TeacherTableSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl bg-white shadow">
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

          {Array.from({ length: 7 }).map(
            (_, index) => (
              <tr
                key={index}
                className="border-b"
              >
                <td className="px-6 py-5">
                  <div className="h-4 w-28 animate-pulse rounded bg-gray-200" />
                </td>

                <td className="px-6 py-5">
                  <div className="h-4 w-28 animate-pulse rounded bg-gray-200" />
                </td>

                <td className="px-6 py-5">
                  <div className="h-4 w-32 animate-pulse rounded bg-gray-200" />
                </td>

                <td className="px-6 py-5">
                  <div className="h-4 w-32 animate-pulse rounded bg-gray-200" />
                </td>

                <td className="px-6 py-5">
                  <div className="h-4 w-20 animate-pulse rounded bg-gray-200" />
                </td>

                <td className="px-6 py-5">
                  <div className="mx-auto h-10 w-40 animate-pulse rounded bg-gray-200" />
                </td>
              </tr>
            ),
          )}

        </tbody>

      </table>
    </div>
  );
}