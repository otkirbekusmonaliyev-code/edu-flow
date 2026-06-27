import { create } from 'zustand';

export type Student = {
  id: string;
  firstName: string;
  lastName: string;
  phone: string;
  parentPhone: string;
  status?: string;
};

type SortBy = 'name' | 'status';

type SortOrder = 'asc' | 'desc';

type StudentState = {
  students: Student[];

  search: string;

  page: number;

  limit: number;

  sortBy: SortBy;

  sortOrder: SortOrder;

  setStudents: (
    students: Student[],
  ) => void;

  addStudent: (
    student: Student,
  ) => void;

  updateStudent: (
    student: Student,
  ) => void;

  deleteStudent: (
    id: string,
  ) => void;

  setSearch: (
    value: string,
  ) => void;

  setPage: (
    page: number,
  ) => void;

  setLimit: (
    limit: number,
  ) => void;

  setSortBy: (
    value: SortBy,
  ) => void;

  setSortOrder: (
    value: SortOrder,
  ) => void;
};

export const useStudentStore =
  create<StudentState>((set) => ({
    students: [],

    search: '',

    page: 1,

    limit: 10,

    sortBy: 'name',

    sortOrder: 'asc',

    setStudents: (students) =>
      set({
        students,
      }),

    addStudent: (student) =>
      set((state) => ({
        students: [
          student,
          ...state.students,
        ],
      })),

    updateStudent: (student) =>
      set((state) => ({
        students: state.students.map(
          (s) =>
            s.id === student.id
              ? student
              : s,
        ),
      })),

    deleteStudent: (id) =>
      set((state) => ({
        students:
          state.students.filter(
            (s) => s.id !== id,
          ),
      })),

    setSearch: (value) =>
      set({
        search: value,
        page: 1,
      }),

    setPage: (page) =>
      set({
        page,
      }),

    setLimit: (limit) =>
      set({
        limit,
        page: 1,
      }),

    setSortBy: (value) =>
      set({
        sortBy: value,
        page: 1,
      }),

    setSortOrder: (value) =>
      set({
        sortOrder: value,
        page: 1,
      }),
  }));