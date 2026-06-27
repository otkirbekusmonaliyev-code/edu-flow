'use client';

import { Payment } from '@/types/payment.types';

interface Props {
  payments: Payment[];
  onDelete: (id: string) => void;
}

export default function PaymentTable({ payments, onDelete }: Props) {
  if (!payments.length) {
    return (
      <div className="bg-white p-6 rounded-xl text-center">
        No payments found
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow overflow-x-auto">
      <table className="w-full">

        <thead className="bg-gray-100">
          <tr>
            <th className="p-4 text-left">Amount</th>
            <th className="p-4 text-left">Method</th>
            <th className="p-4 text-left">Date</th>
            <th className="p-4 text-center">Actions</th>
          </tr>
        </thead>

        <tbody>
          {payments.map((p) => (
            <tr key={p.id} className="border-b">

              <td className="p-4 font-medium">
                ${p.amount}
              </td>

              <td className="p-4">{p.method}</td>

              <td className="p-4">
                {new Date(p.paymentDate).toLocaleDateString()}
              </td>

              <td className="p-4 text-center">
                <button
                  onClick={() => onDelete(p.id)}
                  className="px-3 py-1 bg-red-600 text-white rounded"
                >
                  Delete
                </button>
              </td>

            </tr>
          ))}
        </tbody>

      </table>
    </div>
  );
}