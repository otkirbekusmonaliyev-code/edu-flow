import { api } from '@/lib/api';
import { Attendance, AttendanceStatus } from '@/types/attendance.types';

class AttendanceService {
  async getByLesson(lessonId: string): Promise<Attendance[]> {
    const { data } = await api.get(`/attendance/lesson/${lessonId}`);
    return data;
  }

  async mark(body: {
    studentId: string;
    lessonId: string;
    status: AttendanceStatus;
  }): Promise<Attendance> {
    const { data } = await api.post('/attendance', body);
    return data;
  }

  async bulkUpdate(
    lessonId: string,
    items: { studentId: string; status: AttendanceStatus }[],
  ): Promise<void> {
    await api.post(`/attendance/bulk/${lessonId}`, { items });
  }
}

export const attendanceService = new AttendanceService();