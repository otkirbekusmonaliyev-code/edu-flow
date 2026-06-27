import { create } from 'zustand';
import { Course } from '@/types/course.types';

interface CourseState {
  courses: Course[];

  search: string;

  page: number;

  limit: number;

  setCourses: (courses: Course[]) => void;

  addCourse: (course: Course) => void;

  updateCourse: (course: Course) => void;

  deleteCourse: (id: string) => void;

  setSearch: (value: string) => void;

  setPage: (page: number) => void;

  setLimit: (limit: number) => void;
}

export const useCourseStore = create<CourseState>((set) => ({
  courses: [],

  search: '',

  page: 1,

  limit: 10,

  setCourses: (courses) => set({ courses }),

  addCourse: (course) =>
    set((state) => ({
      courses: [course, ...state.courses],
    })),

  updateCourse: (course) =>
    set((state) => ({
      courses: state.courses.map((c) =>
        c.id === course.id ? course : c,
      ),
    })),

  deleteCourse: (id) =>
    set((state) => ({
      courses: state.courses.filter((c) => c.id !== id),
    })),

  setSearch: (value) =>
    set({
      search: value,
      page: 1,
    }),

  setPage: (page) => set({ page }),

  setLimit: (limit) =>
    set({
      limit,
      page: 1,
    }),
}));