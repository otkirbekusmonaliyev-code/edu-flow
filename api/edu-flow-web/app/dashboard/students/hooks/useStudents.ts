'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';

export function useStudents(page = 1, search = '') {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  const [total, setTotal] = useState(0);
  const [lastPage, setLastPage] = useState(1);

  const fetchStudents = async () => {
    try {
      setLoading(true);

      const res = await api.get('/students', {
        params: {
          page,
          limit: 10,
          search,
        },
      });

      setStudents(res.data.data);
      setTotal(res.data.total);
      setLastPage(res.data.lastPage);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, [page, search]);

  return {
    students,
    loading,
    total,
    lastPage,
    refetch: fetchStudents,
  };
}