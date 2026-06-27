import { create } from 'zustand';
import { Payment } from '@/types/payment.types';

interface PaymentState {
  payments: Payment[];

  search: string;

  page: number;

  limit: number;

  setPayments: (payments: Payment[]) => void;

  addPayment: (payment: Payment) => void;

  deletePayment: (id: string) => void;

  setSearch: (value: string) => void;

  setPage: (page: number) => void;

  setLimit: (limit: number) => void;
}

export const usePaymentStore = create<PaymentState>((set) => ({
  payments: [],

  search: '',

  page: 1,

  limit: 10,

  setPayments: (payments) => set({ payments }),

  addPayment: (payment) =>
    set((state) => ({
      payments: [payment, ...state.payments],
    })),

  deletePayment: (id) =>
    set((state) => ({
      payments: state.payments.filter((p) => p.id !== id),
    })),

  setSearch: (value) =>
    set({
      search: value,
      page: 1,
    }),

  setPage: (page) => set({ page }),

  setLimit: (limit) =>
    set({
      limit,
      page: 1,
    }),
}));