import { create } from 'zustand';

import { Teacher } from '@/types/teacher.types';

interface TeacherStore {
  teachers: Teacher[];

  setTeachers: (
    teachers: Teacher[],
  ) => void;

  addTeacher: (
    teacher: Teacher,
  ) => void;

  updateTeacher: (
    teacher: Teacher,
  ) => void;

  deleteTeacher: (
    id: string,
  ) => void;
}

export const useTeacherStore =
  create<TeacherStore>((set) => ({
    teachers: [],

    setTeachers: (teachers) =>
      set({
        teachers,
      }),

    addTeacher: (teacher) =>
      set((state) => ({
        teachers: [
          teacher,
          ...state.teachers,
        ],
      })),

    updateTeacher: (teacher) =>
      set((state) => ({
        teachers: state.teachers.map(
          (t) =>
            t.id === teacher.id
              ? teacher
              : t,
        ),
      })),

    deleteTeacher: (id) =>
      set((state) => ({
        teachers:
          state.teachers.filter(
            (t) => t.id !== id,
          ),
      })),
  }));