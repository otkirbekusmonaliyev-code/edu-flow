'use client';

import { useEffect } from 'react';

import { useForm } from 'react-hook-form';

import { zodResolver } from '@hookform/resolvers/zod';

import { studentSchema, StudentFormData } from '@/lib/validations/student.schema';

import { studentService } from '@/services/student.service';

import { useStudentStore } from '@/store/student-store';

import { Student } from '@/store/student-store';

interface Props {
  student: Student | null;
  onClose: () => void;
}

export default function EditStudentModal({
  student,
  onClose,
}: Props) {
  const updateStudent = useStudentStore((s) => s.updateStudent);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<StudentFormData>({
    resolver: zodResolver(studentSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      phone: '',
      parentPhone: '',
    },
  });

  // 👉 fill form when student changes
  useEffect(() => {
    if (student) {
      reset({
        firstName: student.firstName,
        lastName: student.lastName,
        phone: student.phone,
        parentPhone: student.parentPhone,
      });
    }
  }, [student, reset]);

  const onSubmit = async (data: StudentFormData) => {
    if (!student) return;

    try {
      const res = await studentService.update(student.id, data);

      updateStudent(res);

      onClose();
    } catch (err) {
      console.log(err);
    }
  };

  if (!student) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center">

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="bg-white p-6 rounded-xl w-[420px]"
      >

        <h2 className="text-xl font-bold mb-4">
          Edit Student
        </h2>

        <div className="space-y-3">

          <div>
            <input
              placeholder="First Name"
              {...register('firstName')}
              className="w-full border p-2 rounded"
            />
            <p className="text-red-500 text-sm">
              {errors.firstName?.message}
            </p>
          </div>

          <div>
            <input
              placeholder="Last Name"
              {...register('lastName')}
              className="w-full border p-2 rounded"
            />
            <p className="text-red-500 text-sm">
              {errors.lastName?.message}
            </p>
          </div>

          <div>
            <input
              placeholder="Phone"
              {...register('phone')}
              className="w-full border p-2 rounded"
            />
            <p className="text-red-500 text-sm">
              {errors.phone?.message}
            </p>
          </div>

          <div>
            <input
              placeholder="Parent Phone"
              {...register('parentPhone')}
              className="w-full border p-2 rounded"
            />
            <p className="text-red-500 text-sm">
              {errors.parentPhone?.message}
            </p>
          </div>

        </div>

        <div className="flex justify-end gap-2 mt-5">

          <button
            type="button"
            onClick={onClose}
            className="px-3 py-2 border rounded"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={isSubmitting}
            className="px-3 py-2 bg-blue-600 text-white rounded"
          >
            {isSubmitting ? 'Updating...' : 'Save'}
          </button>

        </div>

      </form>

    </div>
  );
}