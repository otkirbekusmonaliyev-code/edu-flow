'use client';

import { useForm } from 'react-hook-form';

import { zodResolver } from '@hookform/resolvers/zod';

import FormInput from '@/components/forms/form-input';

import {
  groupSchema,
  GroupFormData,
} from '@/lib/validations/group.schema';

interface GroupFormProps {
  defaultValues?: GroupFormData;

  onSubmit: (
    data: GroupFormData,
  ) => void;
}

export default function GroupForm({
  defaultValues,
  onSubmit,
}: GroupFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } =
    useForm<GroupFormData>({
      resolver:
        zodResolver(groupSchema) as any,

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
        label="Group Name"
        {...register("name")}
        error={
          errors.name?.message
        }
      />

      <FormInput
        label="Course Id"
        {...register(
          "courseId",
        )}
        error={
          errors.courseId
            ?.message
        }
      />

      <FormInput
        label="Teacher Id"
        {...register(
          "teacherId",
        )}
        error={
          errors.teacherId
            ?.message
        }
      />

      <FormInput
        type="date"
        label="Start Date"
        {...register(
          "startDate",
        )}
        error={
          errors.startDate
            ?.message
        }
      />

      <FormInput
        type="date"
        label="End Date"
        {...register(
          "endDate",
        )}
        error={
          errors.endDate
            ?.message
        }
      />

      <FormInput
        type="number"
        label="Max Students"
        {...register(
          "maxStudents",
        )}
        error={
          errors.maxStudents
            ?.message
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