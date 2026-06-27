'use client';

import { useRouter } from "next/navigation";

import StudentForm from "@/components/students/student-form";

import { studentService } from "@/services/student.service";

export default function CreateStudentPage() {

  const router = useRouter();

  const createStudent = async (
    body: any,
  ) => {

    await studentService.create(body);

    router.push("/dashboard/students");

  };

  return (
    <StudentForm
      onSubmit={createStudent}
    />
  );
}