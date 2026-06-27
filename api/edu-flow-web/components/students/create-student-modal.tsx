'use client';

import { useForm } from 'react-hook-form';

import { zodResolver } from '@hookform/resolvers/zod';

import { studentSchema, StudentFormData } from '@/lib/validations/student.schema';

import { studentService } from '@/services/student.service';

import { useStudentStore } from '@/store/student-store';

interface Props {
  onClose: () => void;
}

export default function CreateStudentModal({ onClose }: Props) {
  const addStudent = useStudentStore((s) => s.addStudent);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<StudentFormData>({
    resolver: zodResolver(studentSchema),
  });

  const onSubmit = async (data: StudentFormData) => {
    try {
      const res = await studentService.create(data);

      addStudent(res);

      onClose();
    } catch (err) {
      console.log(err);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center">

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="bg-white p-6 rounded-xl w-[420px]"
      >

        <h2 className="text-xl font-bold mb-4">
          Create Student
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
            {isSubmitting ? 'Saving...' : 'Create'}
          </button>

        </div>

      </form>

    </div>
  );
}