import { z } from 'zod';

export const paymentSchema = z.object({
  studentId: z.string().min(1),

  amount: z.coerce.number().min(1, 'Amount must be greater than 0'),

  paymentDate: z.string(),

  method: z.enum(['CASH', 'CARD', 'TRANSFER']),

  paidBy: z.string().optional(),

  comment: z.string().optional(),
});

export type PaymentFormData = z.infer<typeof paymentSchema>;