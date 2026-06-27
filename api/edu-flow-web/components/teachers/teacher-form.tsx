'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import FormInput from '@/components/forms/form-input';

import {
  teacherSchema,
  TeacherFormData,
} from '@/lib/validations/teacher.schema';

interface TeacherFormProps {
  defaultValues?: TeacherFormData;

  onSubmit: (
    data: TeacherFormData,
  ) => void;
}

export default function TeacherForm({
  defaultValues,
  onSubmit,
}: TeacherFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } =
    useForm<TeacherFormData>({
      resolver:
        zodResolver(
          teacherSchema,
        ) as any,

      defaultValues,
    });

  return (
    <form
      className='space-y-5'
      onSubmit={handleSubmit(
        onSubmit,
      )}
    >
      <FormInput
        label='First Name'
        {...register(
          'firstName',
        )}
        error={
          errors.firstName
            ?.message
        }
      />

      <FormInput
        label='Last Name'
        {...register(
          'lastName',
        )}
        error={
          errors.lastName
            ?.message
        }
      />

      <FormInput
        label='Phone'
        {...register(
          'phone',
        )}
        error={
          errors.phone?.message
        }
      />

      <FormInput
        label='Speciality'
        {...register(
          'speciality',
        )}
        error={
          errors.speciality
            ?.message
        }
      />

      <FormInput
        type='number'
        label='Salary'
        {...register(
          'salaryAmount',
        )}
        error={
          errors.salaryAmount
            ?.message
        }
      />

      <button
        className='rounded-xl bg-blue-600 px-5 py-3 text-white'
      >
        Save
      </button>
    </form>
  );
}