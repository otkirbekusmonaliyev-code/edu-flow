import { api } from '@/lib/api';
import { Group } from '@/types/group.types';

class GroupService {
  async getAll() {
    const { data } = await api.get<Group[]>('/groups');
    return data;
  }

  async getById(id: string) {
    const { data } = await api.get<Group>(`/groups/${id}`);
    return data;
  }

  async create(body: Partial<Group>) {
    const { data } = await api.post('/groups', body);
    return data;
  }

  async update(id: string, body: Partial<Group>) {
    const { data } = await api.patch(`/groups/${id}`, body);
    return data;
  }

  async remove(id: string) {
    const { data } = await api.delete(`/groups/${id}`);
    return data;
  }
}

export const groupService = new GroupService();