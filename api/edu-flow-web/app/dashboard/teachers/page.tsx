'use client';

import { useEffect, useState } from 'react';

import PageHeader from '@/components/shared/page-header';
import DataTable from '@/components/tables/data-table';
import { Teacher } from '@/types/teacher.types';

import { teacherService } from '@/services/teacher.service';

export default function TeachersPage() {
  const [teachers, setTeachers] = useState<Teacher[]>([]);

  useEffect(() => {
    const loadTeachers = async () => {
      const data =
        await teacherService.getAll();

      setTeachers(data);
    };

    loadTeachers();
  }, []);

  return (
    <div>

      <PageHeader
        title="Teachers"
        description="Manage all teachers"
      />

      <DataTable
        columns={[
          {
            key: 'firstName',
            title: 'First Name',
          },
          {
            key: 'lastName',
            title: 'Last Name',
          },
          {
            key: 'phone',
            title: 'Phone',
          },
        ]}
        data={teachers}
      />

    </div>
  );
}