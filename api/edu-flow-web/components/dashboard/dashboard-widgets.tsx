'use client';

import StatCard from '@/components/dashboard/stat-card';
import Permission from '@/components/auth/permission';

export default function DashboardWidgets() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

      <Permission permission="students:view">
        <StatCard title="Students" value={120} />
      </Permission>

      <Permission permission="teachers:view">
        <StatCard title="Teachers" value={25} />
      </Permission>

      <Permission permission="payments:view">
        <StatCard title="Revenue" value="$5000" />
      </Permission>

    </div>
  );
}