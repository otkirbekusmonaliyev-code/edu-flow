import { create } from 'zustand';
import { Group } from '@/types/group.types';

interface GroupState {
  groups: Group[];

  search: string;

  page: number;

  limit: number;

  setGroups: (groups: Group[]) => void;

  addGroup: (group: Group) => void;

  updateGroup: (group: Group) => void;

  deleteGroup: (id: string) => void;

  setSearch: (value: string) => void;

  setPage: (page: number) => void;

  setLimit: (limit: number) => void;
}

export const useGroupStore = create<GroupState>((set) => ({
  groups: [],

  search: '',

  page: 1,

  limit: 10,

  setGroups: (groups) => set({ groups }),

  addGroup: (group) =>
    set((state) => ({
      groups: [group, ...state.groups],
    })),

  updateGroup: (group) =>
    set((state) => ({
      groups: state.groups.map((g) =>
        g.id === group.id ? group : g,
      ),
    })),

  deleteGroup: (id) =>
    set((state) => ({
      groups: state.groups.filter((g) => g.id !== id),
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