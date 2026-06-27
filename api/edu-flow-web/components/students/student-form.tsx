'use client';

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import FormInput from "@/components/forms/form-input";

import {
  studentSchema,
  StudentFormData,
} from "@/lib/validations/student.schema";

interface StudentFormProps {
  defaultValues?: Partial<StudentFormData>;
  onSubmit: (
    data: StudentFormData,
  ) => void;
}

export default function StudentForm({
  defaultValues,
  onSubmit,
}: StudentFormProps) {

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<StudentFormData>({
    resolver: zodResolver(studentSchema),
    defaultValues,
  });

  return (
    <form
      className="space-y-5"
      onSubmit={handleSubmit(onSubmit)}
    >

      <FormInput
        label="First Name"
        {...register("firstName")}
        error={errors.firstName?.message}
      />

      <FormInput
        label="Last Name"
        {...register("lastName")}
        error={errors.lastName?.message}
      />

      <FormInput
        label="Phone"
        {...register("phone")}
        error={errors.phone?.message}
      />

      <FormInput
        label="Parent Phone"
        {...register("parentPhone")}
        error={errors.parentPhone?.message}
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