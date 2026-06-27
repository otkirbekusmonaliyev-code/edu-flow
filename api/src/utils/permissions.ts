import { Role } from '@prisma/client';

export const Permissions = {
  dashboard: [
    Role.SUPER_ADMIN,
    Role.ADMIN,
  ],

  students: [
    Role.SUPER_ADMIN,
    Role.ADMIN,
    Role.TEACHER,
  ],

  teachers: [
    Role.SUPER_ADMIN,
    Role.ADMIN,
  ],

  groups: [
    Role.SUPER_ADMIN,
    Role.ADMIN,
    Role.TEACHER,
  ],

  payments: [
    Role.SUPER_ADMIN,
    Role.ACCOUNTANT,
  ],
};