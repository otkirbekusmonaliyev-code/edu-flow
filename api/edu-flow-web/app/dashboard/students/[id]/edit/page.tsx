'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';

import StudentForm from '@/components/students/student-form';
import { studentService } from '@/services/student.service';
import { StudentFormData } from '@/lib/validations/student.schema';

export default function EditStudentPage() {
  const params = useParams();
  const router = useRouter();

  const [student, setStudent] =
    useState<Partial<StudentFormData>>();

  useEffect(() => {
    const loadStudent = async () => {
      const data = await studentService.getById(
        params.id as string,
      );

      setStudent(data);
    };

    loadStudent();
  }, []);

  const updateStudent = async (
    body: StudentFormData,
  ) => {
    await studentService.update(
      params.id as string,
      body,
    );

    router.push('/dashboard/students');
  };

  if (!student) {
    return <div>Loading...</div>;
  }

  return (
    <StudentForm
      defaultValues={student}
      onSubmit={updateStudent}
    />
  );
}