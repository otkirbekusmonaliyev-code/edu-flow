import { z } from 'zod';

export const groupSchema = z.object({
  name: z.string().min(2, 'Group name too short'),

  courseId: z.string().min(1, 'Course required'),

  teacherId: z.string().min(1, 'Teacher required'),

  startDate: z.string().min(1),

  endDate: z.string().optional(),

  maxStudents: z.coerce.number().min(1).max(200),
});

export type GroupFormData = z.infer<typeof groupSchema>;