'use client';

import {
  useEffect,
  useState,
} from 'react';

import {
  useParams,
  useRouter,
} from 'next/navigation';

import PaymentForm from '@/components/payments/payment-form';

import { paymentService } from '@/services/payment.service';

import {
  PaymentFormData,
} from '@/lib/validations/payment.schema';

export default function EditPaymentPage() {
  const params =
    useParams();

  const router =
    useRouter();

  const [payment, setPayment] =
    useState<PaymentFormData>();

  useEffect(() => {
    const loadPayment =
      async () => {
        const data =
          await paymentService.getById(
            params.id as string,
          );

        setPayment(data);
      };

    loadPayment();
  }, []);

  const updatePayment =
    async (
      body: PaymentFormData,
    ) => {
      await paymentService.update(
        params.id as string,
        body,
      );

      router.push(
        '/dashboard/payments');
    };

  if (!payment) {
    return (
      <div>
        Loading...
      </div>
    );
  }

  return (
    <PaymentForm
      defaultValues={payment}
      onSubmit={updatePayment}
    />
  );
}