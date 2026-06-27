import { create } from 'zustand';
import { Attendance } from '@/types/attendance.types';

interface AttendanceState {
  attendances: Attendance[];

  setAttendances: (data: Attendance[]) => void;

  updateAttendance: (item: Attendance) => void;
}

export const useAttendanceStore = create<AttendanceState>((set) => ({
  attendances: [],

  setAttendances: (data) =>
    set({ attendances: data }),

  updateAttendance: (item) =>
    set((state) => ({
      attendances: state.attendances.map((a) =>
        a.id === item.id ? item : a,
      ),
    })),
}));