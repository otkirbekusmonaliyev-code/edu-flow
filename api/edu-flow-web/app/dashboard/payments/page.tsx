'use client';

import { useEffect, useState } from 'react';

import { paymentService } from '@/services/payment.service';
import { usePaymentStore } from '@/store/payment.store';
import { Payment } from '@/types/payment.types';

import PaymentTable from '@/components/payments/payment-table';
import CreatePaymentModal from '@/components/payments/create-payment-modal';

export default function PaymentsPage() {
  const { payments, setPayments, deletePayment } =
    usePaymentStore();

  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);

  useEffect(() => {
    const load = async () => {
      const data = await paymentService.getAll();
      setPayments(data);
      setLoading(false);
    };

    load();
  }, []);

  const handleDelete = async (id: string) => {
    await paymentService.remove(id);
    deletePayment(id);
  };

  if (loading) return <p>Loading...</p>;

  return (
    <div className="space-y-4">

      <div className="flex justify-between">
        <h1 className="text-2xl font-bold">Payments</h1>

        <button
          onClick={() => setCreateOpen(true)}
          className="bg-green-600 text-white px-4 py-2 rounded"
        >
          + Add Payment
        </button>
      </div>

      <PaymentTable
        payments={payments}
        onDelete={handleDelete}
      />

      {createOpen && (
        <CreatePaymentModal onClose={() => setCreateOpen(false)} />
      )}

    </div>
  );
}