import { z } from 'zod';

export const teacherSchema = z.object({
  firstName: z
    .string()
    .min(2, 'First name must contain at least 2 characters'),

  lastName: z
    .string()
    .min(2, 'Last name must contain at least 2 characters'),

  phone: z
    .string()
    .min(9, 'Invalid phone number'),

  speciality: z
    .string()
    .min(2, 'Speciality is required'),

  salaryAmount: z.coerce
    .number()
    .positive('Salary must be greater than 0'),
});

export type TeacherFormData =
  z.infer<typeof teacherSchema>;