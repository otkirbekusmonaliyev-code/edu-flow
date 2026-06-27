'use client';

import { Teacher } from '@/types/teacher.types';

interface TeacherCardProps {
  teacher: Teacher;
}

export default function TeacherCard({
  teacher,
}: TeacherCardProps) {
  return (
    <div className="rounded-2xl border bg-white p-5 shadow-sm">

      <h2 className="text-xl font-bold">
        {teacher.firstName} {teacher.lastName}
      </h2>

      <p className="mt-2 text-gray-500">
        {teacher.phone}
      </p>

      <p className="mt-1 text-sm text-gray-400">
        {teacher.speciality}
      </p>

    </div>
  );
}