export const permissions: Record<string, string[]> = {
  SUPER_ADMIN: ['*'],
  ADMIN: [
    'students',
    'teachers',
    'courses',
    'groups',
    'payments',
  ],
  TEACHER: ['students', 'groups'],
  ACCOUNTANT: ['payments'],
  STUDENT: [],
};

export function canAccess(
  role: string,
  module: string,
) {
  const allowed = permissions[role];

  if (!allowed) return false;

  return allowed.includes('*') || allowed.includes(module);
}