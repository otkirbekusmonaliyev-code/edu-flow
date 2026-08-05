// edu-flow-web/types/payment.ts
export interface Payment {
  id: string;
  studentId: string;
  amount: number;
  method: 'CASH' | 'CARD' | 'TRANSFER';
  paymentDate: string;
  comment: string | null;
  status: 'PENDING' | 'CONFIRMED' | 'REJECTED';
  confirmedAt: string | null;
  createdAt: string;
  updatedAt: string;
  student: {
    id: string;
    firstName: string;
    lastName: string;
    phone: string;
    group?: {
      id: string;
      name: string;
      course?: {
        id: string;
        name: string;
        price: number;
      };
    };
  };
}

export interface PaymentStats {
  totalIncome: number;
  monthlyIncome: number;
  dailyIncome: number;
  confirmedCount: number;
}

export interface PaymentDebtor {
  id: string;
  firstName: string;
  lastName: string;
  phone: string;
  group: string;
  course: string;
  coursePrice: number;
  totalPaid: number;
  debt: number;
  paymentCount: number;
}