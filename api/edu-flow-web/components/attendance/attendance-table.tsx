'use client';

import { AttendanceStatus } from '@/types/attendance.types';

interface StudentRow {
  id: string;
  firstName: string;
  lastName: string;
  status?: AttendanceStatus;
}

interface Props {
  students: StudentRow[];
  onChange: (studentId: string, status: AttendanceStatus) => void;
}

export default function AttendanceTable({
  students,
  onChange,
}: Props) {
  const getColor = (status?: AttendanceStatus) => {
    switch (status) {
      case 'PRESENT':
        return 'bg-green-100 text-green-700';
      case 'ABSENT':
        return 'bg-red-100 text-red-700';
      case 'LATE':
        return 'bg-yellow-100 text-yellow-700';
      default:
        return 'bg-gray-100 text-gray-600';
    }
  };

  return (
    <div className="bg-white rounded-xl shadow overflow-x-auto">

      <table className="w-full">

        <thead className="bg-gray-100">
          <tr>
            <th className="p-4 text-left">Student</th>
            <th className="p-4 text-center">Status</th>
          </tr>
        </thead>

        <tbody>
          {students.map((s) => (
            <tr key={s.id} className="border-b">

              <td className="p-4">
                {s.firstName} {s.lastName}
              </td>

              <td className="p-4 text-center">

                <select
                  value={s.status || ''}
                  onChange={(e) =>
                    onChange(
                      s.id,
                      e.target.value as AttendanceStatus,
                    )
                  }
                  className={`px-3 py-1 rounded ${getColor(
                    s.status,
                  )}`}
                >
                  <option value="">Select</option>
                  <option value="PRESENT">Present</option>
                  <option value="ABSENT">Absent</option>
                  <option value="LATE">Late</option>
                </select>

              </td>

            </tr>
          ))}
        </tbody>

      </table>
    </div>
  );
}