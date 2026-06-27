import { api } from '@/lib/api';
import { Course } from '@/types/course.types';

class CourseService {
  async getAll() {
    const { data } = await api.get<Course[]>('/courses');
    return data;
  }

  async getById(id: string) {
    const { data } = await api.get<Course>(`/courses/${id}`);
    return data;
  }

  async create(body: Partial<Course>) {
    const { data } = await api.post('/courses', body);
    return data;
  }

  async update(id: string, body: Partial<Course>) {
    const { data } = await api.patch(`/courses/${id}`, body);
    return data;
  }

  async remove(id: string) {
    const { data } = await api.delete(`/courses/${id}`);
    return data;
  }
}

export const courseService = new CourseService();