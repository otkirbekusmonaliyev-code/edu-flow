import { api } from '@/lib/api';

class StudentService {
  async getAll() {
    const { data } = await api.get('/students');
    return data;
  }

  async getById(id: string) {
    const { data } = await api.get(`/students/${id}`);
    return data;
  }

  async create(payload: any) {
    const { data } = await api.post('/students', payload);
    return data;
  }

  async update(id: string, payload: any) {
    const { data } = await api.patch(`/students/${id}`, payload);
    return data;
  }

  async remove(id: string) {
    const { data } = await api.delete(`/students/${id}`);
    return data;
  }
}

export const studentService = new StudentService();