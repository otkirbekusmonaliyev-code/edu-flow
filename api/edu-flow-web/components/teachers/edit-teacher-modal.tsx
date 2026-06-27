'use client';

import { useEffect } from 'react';

import { useForm } from 'react-hook-form';

import { zodResolver } from '@hookform/resolvers/zod';

import {
  teacherSchema,
  TeacherFormData,
} from '@/lib/validations/teacher.schema';

import { Teacher } from '@/types/teacher.types';

import { teacherService } from '@/services/teacher.service';

import { useTeacherStore } from '@/store/teacher-store';

interface Props {
  teacher: Teacher | null;

  onClose: () => void;
}

export default function EditTeacherModal({
  teacher,
  onClose,
}: Props) {
  const updateTeacher =
    useTeacherStore(
      (state) => state.updateTeacher,
    );

  const {
    register,
    handleSubmit,
    reset,
    formState: {
      errors,
      isSubmitting,
    },
  } =
    useForm<TeacherFormData>({
      resolver:
        zodResolver(
          teacherSchema,
        ) as any,
    });

  useEffect(() => {
    if (teacher) {
      reset({
        firstName:
          teacher.firstName,

        lastName:
          teacher.lastName,

        phone:
          teacher.phone,

        speciality:
          teacher.speciality,

        salaryAmount:
          teacher.salaryAmount,
      });
    }
  }, [teacher, reset]);

  const onSubmit = async (
    data: TeacherFormData,
  ) => {
    if (!teacher) return;

    try {
      const res =
        await teacherService.update(
          teacher.id,
          data,
        );

      updateTeacher(res);

      onClose();
    } catch (error) {
      console.log(error);
    }
  };

  if (!teacher) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">

      <form
        onSubmit={handleSubmit(
          onSubmit,
        )}
        className="w-[450px] rounded-2xl bg-white p-6"
      >

        <h2 className="mb-6 text-2xl font-bold">
          Edit Teacher
        </h2>

        <div className="space-y-4">

          <input
            placeholder="First Name"
            {...register(
              'firstName',
            )}
            className="w-full rounded-lg border p-3"
          />

          <p className="text-sm text-red-500">
            {
              errors
                .firstName
                ?.message
            }
          </p>

          <input
            placeholder="Last Name"
            {...register(
              'lastName',
            )}
            className="w-full rounded-lg border p-3"
          />

          <p className="text-sm text-red-500">
            {
              errors
                .lastName
                ?.message
            }
          </p>

          <input
            placeholder="Phone"
            {...register(
              'phone',
            )}
            className="w-full rounded-lg border p-3"
          />

          <p className="text-sm text-red-500">
            {
              errors.phone
                ?.message
            }
          </p>

          <input
            placeholder="Speciality"
            {...register(
              'speciality',
            )}
            className="w-full rounded-lg border p-3"
          />

          <p className="text-sm text-red-500">
            {
              errors
                .speciality
                ?.message
            }
          </p>

          <input
            type="number"
            placeholder="Salary"
            {...register(
              'salaryAmount',
            )}
            className="w-full rounded-lg border p-3"
          />

          <p className="text-sm text-red-500">
            {
              errors
                .salaryAmount
                ?.message
            }
          </p>

        </div>

        <div className="mt-6 flex justify-end gap-3">

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border px-5 py-2"
          >
            Cancel
          </button>

          <button
            disabled={isSubmitting}
            className="rounded-lg bg-blue-600 px-5 py-2 text-white"
          >
            {isSubmitting
              ? 'Updating...'
              : 'Save'}
          </button>

        </div>

      </form>

    </div>
  );
}