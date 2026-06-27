// 'LATE' statusini qo'shdik 
export type AttendanceStatus = 'PRESENT' | 'ABSENT' | 'REASONABLE' | 'LATE';

export interface Attendance {
  id: string;
  studentId: string;
  lessonId: string;
  status: AttendanceStatus;
  date: string;
  createdAt: string;
  updatedAt: string;
}