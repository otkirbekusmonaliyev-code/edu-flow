'use client';

import { useRouter } from 'next/navigation';

import CourseForm from '@/components/courses/course-form';

import { courseService } from '@/services/course.service';

export default function CreateCoursePage() {
  const router =
    useRouter();

  const createCourse =
    async (body: any) => {
      await courseService.create(
        body,
      );

      router.push(
        '/dashboard/courses',
      );
    };

  return (
    <CourseForm
      onSubmit={
        createCourse
      }
    />
  );
}