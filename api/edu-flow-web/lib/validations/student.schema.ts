import { z } from 'zod';

export const studentSchema = z.object({
  firstName: z
    .string()
    .min(2, 'First name too short'),

  lastName: z
    .string()
    .min(2, 'Last name too short'),

  phone: z
    .string()
    .min(9, 'Invalid phone'),

  parentPhone: z
    .string()
    .min(9, 'Invalid parent phone'),
});

export type StudentFormData =
  z.infer<typeof studentSchema>;