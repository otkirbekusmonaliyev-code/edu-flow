import { useAuthStore } from '@/store/auth.store';
import { Permission } from '@/types/rbac.types';
import { hasPermission } from '@/lib/rbac';

export function usePermission() {
  const user = useAuthStore((s) => s.user);

  const can = (permission: Permission) => {
    if (!user) return false;

    return hasPermission(user.role, permission);
  };

  return { can };
}