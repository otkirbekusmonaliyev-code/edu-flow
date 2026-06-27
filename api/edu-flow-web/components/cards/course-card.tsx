'use client';

import { Course } from '@/types/course.types';

interface CourseCardProps {
  course: Course;
}

export default function CourseCard({
  course,
}: CourseCardProps) {
  return (
    <div className="rounded-2xl border bg-white p-5 shadow-sm">

      <h2 className="text-xl font-bold">
        {course.name}
      </h2>

      <p className="mt-2 text-gray-500">
        {course.description}
      </p>

      <p className="mt-1 text-sm text-gray-400">
        {course.price} $
      </p>

    </div>
  );
}