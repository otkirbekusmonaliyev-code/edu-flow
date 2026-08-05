// edu-flow-web/components/payments/PaymentConfirmModal.tsx
'use client';

import { useState } from 'react';
import { CheckIcon, XMarkIcon } from '@heroicons/react/24/outline';
import Modal from '../ui/Modal';
import Button from '../ui/Button';

interface PaymentConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  payment: any;
  onConfirm: (id: string) => Promise<void>;
}

export default function PaymentConfirmModal({
  isOpen,
  onClose,
  payment,
  onConfirm,
}: PaymentConfirmModalProps) {
  const [loading, setLoading] = useState(false);

  const handleConfirm = async () => {
    if (!payment) return;
    setLoading(true);
    try {
      await onConfirm(payment.id);
    } finally {
      setLoading(false);
    }
  };

  if (!payment) return null;

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('uz-UZ', {
      style: 'currency',
      currency: 'UZS',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="md">
      <div className="p-6">
        <div className="text-center">
          <div className="mx-auto w-16 h-16 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mb-4">
            <CheckIcon className="w-8 h-8 text-green-600 dark:text-green-400" />
          </div>
          
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
            To'lovni tasdiqlash
          </h3>
          
          <p className="text-gray-500 dark:text-gray-400 mb-4">
            Quyidagi to'lovni tasdiqlashni tasdiqlaysizmi?
          </p>

          <div className="bg-gray-50 dark:bg-gray-800/50 rounded-lg p-4 mb-6 text-left">
            <div className="grid grid-cols-2 gap-2 text-sm">
              <span className="text-gray-500 dark:text-gray-400">Talaba:</span>
              <span className="font-medium text-gray-900 dark:text-white">
                {payment.student.firstName} {payment.student.lastName}
              </span>
              
              <span className="text-gray-500 dark:text-gray-400">Summa:</span>
              <span className="font-bold text-green-600 dark:text-green-400">
                {formatCurrency(payment.amount)}
              </span>
              
              <span className="text-gray-500 dark:text-gray-400">To'lov usuli:</span>
              <span className="font-medium text-gray-900 dark:text-white">
                {payment.method === 'CASH' ? 'Naqd' : payment.method === 'CARD' ? 'Karta' : 'O\'tkazma'}
              </span>
              
              <span className="text-gray-500 dark:text-gray-400">Sana:</span>
              <span className="font-medium text-gray-900 dark:text-white">
                {new Date(payment.paymentDate).toLocaleDateString('uz-UZ')}
              </span>
              
              {payment.comment && (
                <>
                  <span className="text-gray-500 dark:text-gray-400">Izoh:</span>
                  <span className="font-medium text-gray-900 dark:text-white">
                    {payment.comment}
                  </span>
                </>
              )}
            </div>
          </div>

          <div className="flex items-center justify-center gap-3">
            <Button variant="outline" onClick={onClose} disabled={loading}>
              <XMarkIcon className="w-4 h-4 mr-2" />
              Bekor qilish
            </Button>
            <Button variant="success" onClick={handleConfirm} loading={loading}>
              <CheckIcon className="w-4 h-4 mr-2" />
              Tasdiqlash
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  );
}