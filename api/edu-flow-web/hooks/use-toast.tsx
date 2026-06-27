'use client';

import { useState } from 'react';

import Toast from '@/components/ui/toast';

type ToastType = 'success' | 'error' | 'info';

export function useToast() {
  const [toast, setToast] = useState<{
    message: string;
    type: ToastType;
  } | null>(null);

  const showToast = (
    message: string,
    type: ToastType = 'info',
  ) => {
    setToast({ message, type });
  };

  const ToastComponent = () =>
    toast ? (
      <Toast
        message={toast.message}
        type={toast.type}
        onClose={() => setToast(null)}
      />
    ) : null;

  return {
    showToast,
    ToastComponent,
  };
}