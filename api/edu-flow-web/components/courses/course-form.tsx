'use client';

import { useForm } from 'react-hook-form';

import { zodResolver } from '@hookform/resolvers/zod';

import FormInput from '@/components/forms/form-input';

import {
  courseSchema,
  CourseFormData,
} from '@/lib/validations/course.schema';

interface CourseFormProps {
  defaultValues?: CourseFormData;

  onSubmit: (
    data: CourseFormData,
  ) => void;
}

export default function CourseForm({
  defaultValues,
  onSubmit,
}: CourseFormProps) {

  const {
    register,
    handleSubmit,
    formState: { errors },
  } =
    useForm<CourseFormData>({
      resolver:
        zodResolver(courseSchema) as any,

      defaultValues,
    });

  return (
    <form
      className="space-y-5"
      onSubmit={handleSubmit(
        onSubmit,
      )}
    >
      <FormInput
        label="Course Name"
        {...register(
          "name",
        )}
        error={
          errors.name?.message
        }
      />

      <FormInput
        label="Description"
        {...register(
          "description",
        )}
        error={
          errors.description
            ?.message
        }
      />

      <FormInput
        type="number"
        label="Duration"
        {...register(
          "duration",
        )}
        error={
          errors.duration
            ?.message
        }
      />

      <FormInput
        type="number"
        label="Price"
        {...register(
          "price",
        )}
        error={
          errors.price?.message
        }
      />

      <button
        className="
        rounded-xl
        bg-blue-600
        px-5
        py-3
        text-white
        "
      >
        Save
      </button>

    </form>
  );
}