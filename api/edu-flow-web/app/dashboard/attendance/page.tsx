'use client';

import { useEffect, useState } from 'react';

import AttendanceTable from '@/components/attendance/attendance-table';
import { attendanceService } from '@/services/attendance.service';
import { AttendanceStatus } from '@/types/attendance.types';

interface StudentRow {
  id: string;
  firstName: string;
  lastName: string;
  status?: AttendanceStatus;
}

export default function AttendancePage() {
  const [students, setStudents] = useState<StudentRow[]>([]);
  const [lessonId, setLessonId] = useState<string>('');

  useEffect(() => {
    // demo mock
    setStudents([
      { id: '1', firstName: 'John', lastName: 'Doe' },
      { id: '2', firstName: 'Jane', lastName: 'Smith' },
    ]);
  }, []);

  const handleChange = async (
    studentId: string,
    status: AttendanceStatus,
  ) => {
    setStudents((prev) =>
      prev.map((s) =>
        s.id === studentId ? { ...s, status } : s,
      ),
    );

    await attendanceService.mark({
      studentId,
      lessonId: lessonId || 'demo-lesson',
      status,
    });
  };

  return (
    <div className="space-y-6">

      <h1 className="text-2xl font-bold">
        Attendance
      </h1>

      <AttendanceTable
        students={students}
        onChange={handleChange}
      />

    </div>
  );
}