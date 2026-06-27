'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import FormInput from '@/components/forms/form-input';

import {
  paymentSchema,
  PaymentFormData,
} from '@/lib/validations/payment.schema';

interface PaymentFormProps {
  defaultValues?: PaymentFormData;

  onSubmit: (
    data: PaymentFormData,
  ) => void;
}

export default function PaymentForm({
  defaultValues,
  onSubmit,
}: PaymentFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<PaymentFormData>({
    resolver: zodResolver(
      paymentSchema,
    ) as any,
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
        label="Student Id"
        {...register(
          'studentId',
        )}
        error={
          errors.studentId?.message
        }
      />

      <FormInput
        type="number"
        label="Amount"
        {...register(
          'amount',
        )}
        error={
          errors.amount?.message
        }
      />

      <FormInput
        type="date"
        label="Payment Date"
        {...register(
          'paymentDate',
        )}
        error={
          errors.paymentDate?.message
        }
      />

      <FormInput
        label="Method"
        {...register(
          'method',
        )}
        error={
          errors.method?.message
        }
      />

      <FormInput
        label="Paid By"
        {...register(
          'paidBy',
        )}
        error={
          errors.paidBy?.message
        }
      />

      <FormInput
        label="Comment"
        {...register(
          'comment',
        )}
        error={
          errors.comment?.message
        }
      />

      <button
        className="
        bg-blue-600
        text-white
        rounded-xl
        px-5
        py-3
        "
      >
        Save
      </button>
    </form>
  );
}