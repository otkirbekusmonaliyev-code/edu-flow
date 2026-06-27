'use client';

import { useRouter } from 'next/navigation';

import PaymentForm from '@/components/payments/payment-form';

import { paymentService } from '@/services/payment.service';

export default function CreatePaymentPage() {
  const router =
    useRouter();

  const createPayment =
    async (body: any) => {
      await paymentService.create(
        body,
      );

      router.push(
        '/dashboard/payments',
      );
    };

  return (
    <PaymentForm
      onSubmit={
        createPayment
      }
    />
  );
}