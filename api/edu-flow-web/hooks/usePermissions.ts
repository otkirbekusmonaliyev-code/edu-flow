// edu-flow-web/hooks/usePermission.ts
'use client';

import { useState, useEffect } from 'react';
import { useAuthStore } from '@/store/auth.store';

type PermissionAction = 'view' | 'create' | 'edit' | 'delete';
type ModuleName = 
  | 'Dashboard'
  | 'Students'
  | 'Teachers'
  | 'Courses'
  | 'Groups'
  | 'Payments'
  | 'Attendance'
  | 'Users'
  | 'Roles'
  | 'Tests'
  | 'Reports'
  | 'Settings'
  | 'Profile';

interface PermissionRule {
  module: ModuleName;
  actions: PermissionAction[];
}

// ─── Rol bo'yicha ruxsatlar ───
const ROLE_PERMISSIONS: Record<string, PermissionRule[]> = {
  SUPER_ADMIN: [
    { module: 'Dashboard', actions: ['view'] },
    { module: 'Students', actions: ['view', 'create', 'edit', 'delete'] },
    { module: 'Teachers', actions: ['view', 'create', 'edit', 'delete'] },
    { module: 'Courses', actions: ['view', 'create', 'edit', 'delete'] },
    { module: 'Groups', actions: ['view', 'create', 'edit', 'delete'] },
    { module: 'Payments', actions: ['view', 'create', 'edit', 'delete'] },
    { module: 'Attendance', actions: ['view'] },
    { module: 'Users', actions: ['view', 'create', 'edit', 'delete'] },
    { module: 'Roles', actions: ['view'] },
    { module: 'Tests', actions: ['view', 'create', 'edit', 'delete'] },
    { module: 'Reports', actions: ['view', 'create'] },
    { module: 'Settings', actions: ['view', 'edit'] },
    { module: 'Profile', actions: ['view', 'edit'] },
  ],

  ADMIN: [
    { module: 'Dashboard', actions: ['view'] },
    { module: 'Students', actions: ['view', 'create', 'edit', 'delete'] },
    { module: 'Teachers', actions: ['view', 'create', 'edit', 'delete'] },
    { module: 'Courses', actions: ['view', 'create', 'edit', 'delete'] },
    { module: 'Groups', actions: ['view', 'create', 'edit', 'delete'] },
    { module: 'Payments', actions: ['view', 'create', 'edit', 'delete'] },
    { module: 'Attendance', actions: ['view'] },
    { module: 'Users', actions: ['view', 'create', 'edit', 'delete'] },
    { module: 'Roles', actions: ['view'] },
    { module: 'Tests', actions: ['view', 'create', 'edit', 'delete'] },
    { module: 'Reports', actions: ['view', 'create'] },
    { module: 'Settings', actions: ['view', 'edit'] },
    { module: 'Profile', actions: ['view', 'edit'] },
  ],

  TEACHER: [
    { module: 'Dashboard', actions: ['view'] },
    { module: 'Students', actions: ['view', 'create', 'edit'] },
    { module: 'Teachers', actions: ['view'] },
    { module: 'Courses', actions: ['view'] },
    { module: 'Groups', actions: ['view'] },
    { module: 'Attendance', actions: ['view', 'create', 'edit', 'delete'] },
    { module: 'Tests', actions: ['view', 'create', 'edit', 'delete'] },
    { module: 'Profile', actions: ['view', 'edit'] },
  ],

  ACCOUNTANT: [
    { module: 'Dashboard', actions: ['view'] },
    { module: 'Students', actions: ['view'] },
    { module: 'Teachers', actions: ['view'] },
    { module: 'Courses', actions: ['view'] },
    { module: 'Groups', actions: ['view'] },
    { module: 'Payments', actions: ['view', 'create', 'edit', 'delete'] },
    { module: 'Attendance', actions: ['view'] },
    { module: 'Reports', actions: ['view', 'create'] },
    { module: 'Profile', actions: ['view', 'edit'] },
  ],

  STUDENT: [
    { module: 'Dashboard', actions: ['view'] },
    { module: 'Attendance', actions: ['view'] },
    { module: 'Tests', actions: ['view'] },
    { module: 'Profile', actions: ['view', 'edit'] },
  ],
};

export function usePermission(module: ModuleName, action: PermissionAction = 'view') {
  const { user } = useAuthStore();
  const [hasPermission, setHasPermission] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setHasPermission(false);
      setLoading(false);
      return;
    }

    const role = user.role;
    const permissions = ROLE_PERMISSIONS[role];

    if (!permissions) {
      setHasPermission(false);
      setLoading(false);
      return;
    }

    const rule = permissions.find(p => p.module === module);
    
    if (!rule) {
      setHasPermission(false);
      setLoading(false);
      return;
    }

    setHasPermission(rule.actions.includes(action));
    setLoading(false);
  }, [user, module, action]);

  return { hasPermission, loading, user };
}

// ─── Qulaylik uchun individual hook'lar ───
export function useCanView(module: ModuleName) {
  const { hasPermission, loading } = usePermission(module, 'view');
  return { canView: hasPermission, loading };
}

export function useCanCreate(module: ModuleName) {
  const { hasPermission, loading } = usePermission(module, 'create');
  return { canCreate: hasPermission, loading };
}

export function useCanEdit(module: ModuleName) {
  const { hasPermission, loading } = usePermission(module, 'edit');
  return { canEdit: hasPermission, loading };
}

export function useCanDelete(module: ModuleName) {
  const { hasPermission, loading } = usePermission(module, 'delete');
  return { canDelete: hasPermission, loading };
}

// ─── Bir nechta ruxsatni tekshirish ───
export function usePermissions(checks: { module: ModuleName; action: PermissionAction }[]) {
  const { user } = useAuthStore();
  const [results, setResults] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setResults({});
      setLoading(false);
      return;
    }

    const role = user.role;
    const permissions = ROLE_PERMISSIONS[role];

    if (!permissions) {
      setResults({});
      setLoading(false);
      return;
    }

    const newResults: Record<string, boolean> = {};
    for (const check of checks) {
      const key = `${check.module}:${check.action}`;
      const rule = permissions.find(p => p.module === check.module);
      newResults[key] = rule?.actions.includes(check.action) || false;
    }

    setResults(newResults);
    setLoading(false);
  }, [user, checks]);

  return { results, loading };
}

// ─── Faqat rolni tekshirish ───
export function useHasRole(roles: string | string[]) {
  const { user } = useAuthStore();
  const roleList = Array.isArray(roles) ? roles : [roles];
  return user ? roleList.includes(user.role) : false;
}

// ─── Ruxsatlar jadvalini olish ───
export function getModulePermissions(role: string, module: ModuleName): PermissionAction[] {
  const permissions = ROLE_PERMISSIONS[role];
  if (!permissions) return [];
  const rule = permissions.find(p => p.module === module);
  return rule?.actions || [];
}

// ─── Ruxsat borligini tekshirish (sync) ───
export function hasPermissionSync(role: string, module: ModuleName, action: PermissionAction = 'view'): boolean {
  const permissions = ROLE_PERMISSIONS[role];
  if (!permissions) return false;
  const rule = permissions.find(p => p.module === module);
  return rule?.actions.includes(action) || false;
}