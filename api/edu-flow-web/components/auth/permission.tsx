import { ReactNode } from 'react';
import { usePermission } from '@/hooks/use-permission';
import type { Permission } from '@/types/rbac.types';

interface Props {
  permission: Permission;

  children: ReactNode;
}

export default function Permission({
  permission,
  children,
}: Props) {
  const { can } = usePermission();

  if (!can(permission)) return null;

  return <>{children}</>;
}