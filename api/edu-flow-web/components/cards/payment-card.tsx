'use client';

import { Payment } from '@/types/payment.types';

interface PaymentCardProps {
  payment: Payment;
}

export default function PaymentCard({
  payment,
}: PaymentCardProps) {
  return (
    <div className="rounded-2xl border bg-white p-5 shadow-sm">

      <h2 className="text-xl font-bold">
        {payment.amount} $
      </h2>

      <p className="mt-2 text-gray-500">
        {payment.method}
      </p>

      <p className="mt-1 text-sm text-gray-400">
        {payment.paymentDate}
      </p>

    </div>
  );
}