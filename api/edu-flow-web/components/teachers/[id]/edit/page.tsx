'use client';

import { useEffect, useState } from 'react';

import {
  useParams,
  useRouter,
} from 'next/navigation';

import TeacherForm from '@/components/teachers/teacher-form';

import { teacherService } from '@/services/teacher.service';

import { TeacherFormData } from '@/lib/validations/teacher.schema';

export default function EditTeacherPage() {
  const params =
    useParams();

  const router =
    useRouter();

  const [teacher, setTeacher] =
    useState<TeacherFormData>();

  useEffect(() => {
    const loadTeacher =
      async () => {
        const data =
          await teacherService.getById(
            params.id as string,
          );

        setTeacher(data);
      };

    loadTeacher();
  }, []);

  const updateTeacher =
    async (
      body: TeacherFormData,
    ) => {
      await teacherService.update(
        params.id as string,
        body,
      );

      router.push(
        '/dashboard/teachers',
      );
    };

  if (!teacher) {
    return <div>Loading...</div>;
  }

  return (
    <TeacherForm
      defaultValues={
        teacher
      }
      onSubmit={
        updateTeacher
      }
    />
  );
}