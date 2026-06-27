import { Role } from '@/types/auth.types';
import { Permission } from '@/types/rbac.types';

const rolePermissions: Record<Role, Permission[]> = {
  SUPER_ADMIN: [
    'dashboard:view',
    'students:view',
    'students:create',
    'students:edit',
    'students:delete',
    'teachers:view',
    'teachers:create',
    'teachers:edit',
    'teachers:delete',
    'courses:view',
    'courses:create',
    'courses:edit',
    'courses:delete',
    'payments:view',
    'payments:create',
    'payments:refund',
    'reports:view',
  ],

  OWNER: [
    'dashboard:view',
    'students:view',
    'students:create',
    'students:edit',
    'teachers:view',
    'courses:view',
    'payments:view',
    'reports:view',
  ],

  ADMIN: [
    'dashboard:view',
    'students:view',
    'students:create',
    'students:edit',
    'teachers:view',
    'courses:view',
    'payments:view',
  ],

  TEACHER: [
    'dashboard:view',
    'students:view',
    'courses:view',
  ],

  ACCOUNTANT: [
    'dashboard:view',
    'payments:view',
    'payments:create',
    'reports:view',
  ],

  STUDENT: [
    'dashboard:view',
  ],
};

export function hasPermission(
  role: Role,
  permission: Permission,
): boolean {
  return rolePermissions[role]?.includes(permission);
}