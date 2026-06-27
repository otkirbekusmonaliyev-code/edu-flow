import { api } from '@/lib/api';

import { Teacher } from '@/types/teacher.types';

class TeacherService {
  async getAll() {
    const { data } =
      await api.get<Teacher[]>(
        '/teachers',
      );

    return data;
  }

  async getById(id: string) {
    const { data } =
      await api.get<Teacher>(
        `/teachers/${id}`,
      );

    return data;
  }

  async create(body: any) {
    const { data } =
      await api.post(
        '/teachers',
        body,
      );

    return data;
  }

  async update(
    id: string,
    body: any,
  ) {
    const { data } =
      await api.patch(
        `/teachers/${id}`,
        body,
      );

    return data;
  }

  async remove(id: string) {
    const { data } =
      await api.delete(
        `/teachers/${id}`,
      );

    return data;
  }
}

export const teacherService =
  new TeacherService();