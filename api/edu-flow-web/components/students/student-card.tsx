import { Student } from '@/types/student.types';

interface StudentCardProps {
  student: Student;
}

export default function StudentCard({
  student,
}: StudentCardProps) {
  return (
    <div className="rounded-xl bg-white p-5 shadow">

      <h3 className="text-xl font-semibold">
        {student.firstName} {student.lastName}
      </h3>

      <p className="mt-2 text-gray-500">
        {student.phone}
      </p>

      <p className="mt-2">
        {student.status}
      </p>

    </div>
  );
}