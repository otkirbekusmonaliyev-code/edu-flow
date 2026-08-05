// edu-flow-web/hooks/useAttendance.ts
'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { api } from '@/lib/api';

interface StudentAttendance {
  studentId: string;
  firstName: string;
  lastName: string;
  status: 'PRESENT' | 'ABSENT' | 'LATE' | 'PENDING';
  note: string | null;
  attendanceId: string | null;
}

interface AttendanceData {
  groupId: string;
  groupName: string;
  course?: { id: string; name: string };
  date: string;
  students: StudentAttendance[];
  total: number;
  present: number;
  absent: number;
  late: number;
}

interface SaveResult {
  success: boolean;
  saved: number;
  failed: number;
  total: number;
  timestamp: string;
}

export function useAttendance(groupId: string | null, date: string) {
  const [data, setData] = useState<AttendanceData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const [localAttendance, setLocalAttendance] = useState<AttendanceData | null>(null);

  const loadAttendance = useCallback(async () => {
    if (!groupId || !date) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await api.get<AttendanceData>(`/attendance/group/${groupId}/date/${date}`);
      console.log('📡 Attendance loaded:', res);
      
      if (res && typeof res === 'object') {
        setData(res);
        setLocalAttendance(res);
      } else {
        setData(null);
        setLocalAttendance(null);
      }
    } catch (err: any) {
      console.error('❌ Load attendance error:', err);
      setError(err?.message || 'Ma\'lumotlarni yuklashda xatolik');
      setData(null);
      setLocalAttendance(null);
    } finally {
      setLoading(false);
    }
  }, [groupId, date]);

  const saveAttendance = useCallback(async (records: any[]) => {
    if (!groupId) return null;

    setSaving(true);
    setError(null);

    try {
      const result = await api.post<SaveResult>('/attendance/bulk', { records });
      setLastSaved(new Date());
      await loadAttendance();
      return result;
    } catch (err: any) {
      console.error('❌ Save attendance error:', err);
      setError(err?.message || 'Saqlashda xatolik');
      return null;
    } finally {
      setSaving(false);
    }
  }, [groupId, loadAttendance]);

  const updateStudentStatus = useCallback((studentId: string, status: string) => {
    setLocalAttendance((prev: AttendanceData | null) => {
      if (!prev) return prev;
      return {
        ...prev,
        students: prev.students.map((s: StudentAttendance) =>
          s.studentId === studentId ? { ...s, status: status as any } : s
        ),
      };
    });
  }, []);

  // ── Auto-refresh (real-time) ──
  useEffect(() => {
    if (!groupId || !date) return;

    loadAttendance();

    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }

    intervalRef.current = setInterval(() => {
      loadAttendance();
    }, 10000);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [groupId, date, loadAttendance]);

  return {
    data: localAttendance || data,
    loading,
    error,
    saving,
    lastSaved,
    loadAttendance,
    saveAttendance,
    updateStudentStatus,
  };
}