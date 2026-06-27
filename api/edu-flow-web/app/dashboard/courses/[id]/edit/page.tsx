'use client';

import {
  useEffect,
  useState,
} from 'react';

import {
  useParams,
  useRouter,
} from 'next/navigation';

import CourseForm from '@/components/courses/course-form';

import { courseService } from '@/services/course.service';

import { CourseFormData } from '@/lib/validations/course.schema';

export default function EditCoursePage() {
  const params =
    useParams();

  const router =
    useRouter();

  const [course, setCourse] =
    useState<CourseFormData>();

  useEffect(() => {
    const loadCourse =
      async () => {
        const data =
          await courseService.getById(
            params.id as string,
          );

        setCourse(data);
      };

    loadCourse();
  }, []);

  const updateCourse =
    async (
      body: CourseFormData,
    ) => {
      await courseService.update(
        params.id as string,
        body,
      );

      router.push(
        '/dashboard/courses',
      );
    };

  if (!course) {
    return <div>Loading...</div>;
  }

  return (
    <CourseForm
      defaultValues={course}
      onSubmit={updateCourse}
    />
  );
}