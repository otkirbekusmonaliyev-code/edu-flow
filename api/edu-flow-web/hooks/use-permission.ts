// edu-flow-web/hooks/usePermissions.ts
import { useEffect, useState } from 'react';
import { useAuthStore } from '@/store/auth.store';
import { ModuleType, ActionType } from '@/lib/permissions';

const API = 'http://localhost:3000/api';

async function fetchPermissions(role: string): Promise<any> {
  const token = localStorage.getItem('accessToken');
  console.log('📡 Fetching permissions for role:', role);
  
  const res = await fetch(`${API}/roles/permissions/${role}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
  
  if (!res.ok) {
    console.error('❌ Failed to fetch permissions:', res.status);
    return null;
  }
  
  const data = await res.json();
  console.log('✅ Permissions received:', data);
  return data;
}

export function usePermissions() {
  const { user } = useAuthStore();
  const [permissions, setPermissions] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user?.role) {
      setLoading(false);
      return;
    }

    setLoading(true);
    fetchPermissions(user.role)
      .then((data) => {
        if (data) {
          setPermissions(data);
          console.log('✅ Permissions set:', data);
        } else {
          // Agar permissions kelmasa, default ruxsatlarni yaratamiz
          const defaultPermissions = {
            dashboard: { view: true, create: false, edit: false, delete: false },
            students: { view: true, create: true, edit: true, delete: true },
            teachers: { view: true, create: true, edit: true, delete: true },
            courses: { view: true, create: true, edit: true, delete: true },
            groups: { view: true, create: true, edit: true, delete: true },
            payments: { view: true, create: true, edit: true, delete: true },
            attendance: { view: true, create: true, edit: true, delete: true },
            users: { view: true, create: true, edit: true, delete: true },
            roles: { view: true, create: true, edit: true, delete: true },
            tests: { view: true, create: true, edit: true, delete: true },
            reports: { view: true, create: true, edit: true, delete: true },
            settings: { view: true, create: false, edit: true, delete: false },
            profile: { view: true, create: false, edit: true, delete: false },
          };
          setPermissions(defaultPermissions);
          console.log('✅ Default permissions set:', defaultPermissions);
        }
        setError(null);
      })
      .catch((err) => {
        console.error('❌ Permissions error:', err);
        setError(err.message);
        // Xatolik bo'lsa ham default ruxsatlarni beramiz
        const defaultPermissions = {
          dashboard: { view: true, create: false, edit: false, delete: false },
          students: { view: true, create: true, edit: true, delete: true },
          teachers: { view: true, create: true, edit: true, delete: true },
          courses: { view: true, create: true, edit: true, delete: true },
          groups: { view: true, create: true, edit: true, delete: true },
          payments: { view: true, create: true, edit: true, delete: true },
          attendance: { view: true, create: true, edit: true, delete: true },
          users: { view: true, create: true, edit: true, delete: true },
          roles: { view: true, create: true, edit: true, delete: true },
          tests: { view: true, create: true, edit: true, delete: true },
          reports: { view: true, create: true, edit: true, delete: true },
          settings: { view: true, create: false, edit: true, delete: false },
          profile: { view: true, create: false, edit: true, delete: false },
        };
        setPermissions(defaultPermissions);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [user?.role]);

  const hasPermission = (module: ModuleType, action: ActionType): boolean => {
    if (!permissions) {
      console.warn('⚠️ Permissions not loaded yet, returning false');
      return false;
    }
    if (!permissions[module]) {
      console.warn(`⚠️ Module "${module}" not found in permissions`);
      return false;
    }
    const result = permissions[module][action] === true;
    console.log(`🔍 hasPermission: ${module}.${action} = ${result}`);
    return result;
  };

  const canView = (module: ModuleType) => hasPermission(module, 'view');
  const canCreate = (module: ModuleType) => hasPermission(module, 'create');
  const canEdit = (module: ModuleType) => hasPermission(module, 'edit');
  const canDelete = (module: ModuleType) => hasPermission(module, 'delete');

  return {
    permissions,
    loading,
    error,
    hasPermission,
    canView,
    canCreate,
    canEdit,
    canDelete,
  };
}