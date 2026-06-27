import { z } from 'zod';

export const courseSchema = z.object({
  name: z.string().min(2, 'Course name too short'),

  description: z.string().min(5, 'Description too short'),

  duration: z.coerce.number().min(1, 'Invalid duration'),

  price: z.coerce.number().min(0, 'Invalid price'),
});

export type CourseFormData = z.infer<typeof courseSchema>;