export interface Group {
  id: string;

  name: string;

  courseId: string;

  teacherId: string;

  startDate: string;

  endDate?: string;

  maxStudents: number;

  isActive: boolean;

  createdAt: string;

  updatedAt: string;
}