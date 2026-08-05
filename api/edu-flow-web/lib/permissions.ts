// edu-flow-web/lib/permissions.ts

export type ModuleType = 
  | 'dashboard'
  | 'students'
  | 'teachers'
  | 'courses'
  | 'groups'
  | 'payments'
  | 'attendance'
  | 'tests'
  | 'users'
  | 'roles'
  | 'reports'
  | 'settings';

export type ActionType = 'view' | 'create' | 'edit' | 'delete';

export type Permission = {
  view: boolean;
  create: boolean;
  edit: boolean;
  delete: boolean;
};

export type RolePermissions = {
  [key in ModuleType]: Permission;
};

// Har bir rol uchun ruxsatlar
export const rolePermissions: Record<string, RolePermissions> = {
  SUPER_ADMIN: {
    dashboard: { view: true, create: true, edit: true, delete: true },
    students: { view: true, create: true, edit: true, delete: true },
    teachers: { view: true, create: true, edit: true, delete: true },
    courses: { view: true, create: true, edit: true, delete: true },
    groups: { view: true, create: true, edit: true, delete: true },
    payments: { view: true, create: true, edit: true, delete: true },
    attendance: { view: true, create: true, edit: true, delete: true },
    tests: { view: true, create: true, edit: true, delete: true },
    users: { view: true, create: true, edit: true, delete: true },
    roles: { view: true, create: true, edit: true, delete: true },
    reports: { view: true, create: true, edit: true, delete: true },
    settings: { view: true, create: true, edit: true, delete: true },
  },
  ADMIN: {
    dashboard: { view: true, create: false, edit: false, delete: false },
    students: { view: true, create: true, edit: true, delete: true },
    teachers: { view: true, create: true, edit: true, delete: true },
    courses: { view: true, create: true, edit: true, delete: true },
    groups: { view: true, create: true, edit: true, delete: true },
    payments: { view: true, create: true, edit: true, delete: true },
    attendance: { view: true, create: false, edit: false, delete: false },
    tests: { view: true, create: true, edit: true, delete: true },
    users: { view: true, create: true, edit: true, delete: true },
    roles: { view: true, create: false, edit: false, delete: false },
    reports: { view: true, create: true, edit: false, delete: false },
    settings: { view: true, create: true, edit: true, delete: true },
  },
  TEACHER: {
    dashboard: { view: true, create: false, edit: false, delete: false },
    students: { view: true, create: true, edit: true, delete: false },
    teachers: { view: true, create: false, edit: false, delete: false },
    courses: { view: true, create: false, edit: false, delete: false },
    groups: { view: true, create: false, edit: false, delete: false },
    payments: { view: true, create: false, edit: false, delete: false },
    attendance: { view: true, create: true, edit: true, delete: true },
    tests: { view: true, create: true, edit: true, delete: true },
    users: { view: false, create: false, edit: false, delete: false },
    roles: { view: false, create: false, edit: false, delete: false },
    reports: { view: true, create: false, edit: false, delete: false },
    settings: { view: true, create: false, edit: false, delete: false },
  },
  ACCOUNTANT: {
    dashboard: { view: true, create: false, edit: false, delete: false },
    students: { view: true, create: false, edit: false, delete: false },
    teachers: { view: true, create: false, edit: false, delete: false },
    courses: { view: true, create: false, edit: false, delete: false },
    groups: { view: true, create: false, edit: false, delete: false },
    payments: { view: true, create: true, edit: true, delete: true },
    attendance: { view: true, create: false, edit: false, delete: false },
    tests: { view: true, create: false, edit: false, delete: false },
    users: { view: false, create: false, edit: false, delete: false },
    roles: { view: false, create: false, edit: false, delete: false },
    reports: { view: true, create: true, edit: false, delete: false },
    settings: { view: true, create: false, edit: false, delete: false },
  },
  STUDENT: {
    dashboard: { view: true, create: false, edit: false, delete: false },
    students: { view: false, create: false, edit: false, delete: false },
    teachers: { view: false, create: false, edit: false, delete: false },
    courses: { view: false, create: false, edit: false, delete: false },
    groups: { view: false, create: false, edit: false, delete: false },
    payments: { view: true, create: false, edit: false, delete: false },
    attendance: { view: true, create: false, edit: false, delete: false },
    tests: { view: true, create: false, edit: false, delete: false },
    users: { view: false, create: false, edit: false, delete: false },
    roles: { view: false, create: false, edit: false, delete: false },
    reports: { view: false, create: false, edit: false, delete: false },
    settings: { view: true, create: false, edit: false, delete: false },
  },
};

// Module nomlarini chiroyli ko'rinishi uchun
export const moduleLabels: Record<ModuleType, string> = {
  dashboard: 'Dashboard',
  students: "O'quvchilar",
  teachers: "O'qituvchilar",
  courses: 'Kurslar',
  groups: 'Guruhlar',
  payments: "To'lovlar",
  attendance: 'Davomat',
  tests: 'Testlar',
  users: 'Foydalanuvchilar',
  roles: 'Rollar',
  reports: 'Hisobotlar',
  settings: 'Sozlamalar',
};

export const actionLabels: Record<ActionType, string> = {
  view: "Ko'rish",
  create: 'Yaratish',
  edit: 'Tahrirlash',
  delete: "O'chirish",
};