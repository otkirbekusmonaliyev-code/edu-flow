'use client';

import { useRouter } from 'next/navigation';

import TeacherForm from '@/components/teachers/teacher-form';

import { teacherService } from '@/services/teacher.service';

export default function CreateTeacherPage() {
  const router =
    useRouter();

  const createTeacher =
    async (body: any) => {
      await teacherService.create(
        body,
      );

      router.push(
        '/dashboard/teachers',
      );
    };

  return (
    <TeacherForm
      onSubmit={
        createTeacher
      }
    />
  );
}