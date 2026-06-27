'use client';

import { useState } from 'react';
import { paymentService } from '@/services/payment.service';
import { usePaymentStore } from '@/store/payment.store';
import type { PaymentMethod } from '@/types/payment.types';

interface Props {
  onClose: () => void;
}

export default function CreatePaymentModal({ onClose }: Props) {
  const addPayment = usePaymentStore((s) => s.addPayment);

  const [form, setForm] = useState<{
    studentId: string;
    amount: number;
    method: PaymentMethod;
  }>({
    studentId: '',
    amount: 0,
    method: 'CASH',
  });

  const handleSubmit = async () => {
    const data = await paymentService.create({
      ...form,
      paymentDate: new Date().toISOString(),
    });

    addPayment(data);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center">

      <div className="bg-white p-6 rounded-xl w-[420px]">

        <h2 className="text-xl font-bold mb-4">
          Create Payment
        </h2>

        <input
          placeholder="Student ID"
          className="w-full border p-2 mb-2"
          onChange={(e) =>
            setForm({ ...form, studentId: e.target.value })
          }
        />

        <input
          type="number"
          placeholder="Amount"
          className="w-full border p-2 mb-2"
          onChange={(e) =>
            setForm({ ...form, amount: Number(e.target.value) })
          }
        />

        <select
          className="w-full border p-2 mb-2"
          onChange={(e) =>
            setForm({ ...form, method: e.target.value as PaymentMethod })
          }
        >
          <option value="CASH">Cash</option>
          <option value="CARD">Card</option>
          <option value="TRANSFER">Transfer</option>
        </select>

        <div className="flex justify-end gap-2 mt-4">
          <button onClick={onClose}>Cancel</button>

          <button
            onClick={handleSubmit}
            className="bg-green-600 text-white px-3 py-1 rounded"
          >
            Save
          </button>
        </div>

      </div>

    </div>
  );
}