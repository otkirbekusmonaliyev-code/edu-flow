'use client';

import { Group } from '@/types/group.types';

interface GroupCardProps {
  group: Group;
}

export default function GroupCard({
  group,
}: GroupCardProps) {
  return (
    <div className="rounded-2xl border bg-white p-5 shadow-sm">

      <h2 className="text-xl font-bold">
        {group.name}
      </h2>

      <p className="mt-2 text-gray-500">
        Max Students: {group.maxStudents}
      </p>

    </div>
  );
}