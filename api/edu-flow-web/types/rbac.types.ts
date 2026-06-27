import { Role } from '@/types/auth.types';

export type Permission =
  | 'dashboard:view'
  | 'students:view'
  | 'students:create'
  | 'students:edit'
  | 'students:delete'
  | 'teachers:view'
  | 'teachers:create'
  | 'teachers:edit'
  | 'teachers:delete'
  | 'courses:view'
  | 'courses:create'
  | 'courses:edit'
  | 'courses:delete'
  | 'payments:view'
  | 'payments:create'
  | 'payments:refund'
  | 'reports:view';