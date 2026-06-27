export type PaymentMethod = 'CASH' | 'CARD' | 'TRANSFER';

export interface Payment {
  id: string;

  studentId: string;

  amount: number;

  paymentDate: string;

  method: PaymentMethod;

  paidBy?: string;

  comment?: string;

  createdAt: string;

  updatedAt: string;
}