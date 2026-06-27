'use client';

import { useEffect, useMemo, useState } from 'react';

import StudentTable from '@/components/students/student-table';
import CreateStudentModal from '@/components/students/create-student-modal';
import EditStudentModal from '@/components/students/edit-student-modal';

import Pagination from '@/components/ui/pagination';
import LoadingSpinner from '@/components/ui/loading-spinner';
import EmptyState from '@/components/shared/empty-state';
import StudentFilter from '@/components/students/student-filter';

import { studentService } from '@/services/student.service';
import { useStudentStore, Student } from '@/store/student-store';
import { useToast } from '@/hooks/use-toast';

export default function StudentsPage() {
  const {
    students,
    setStudents,
    deleteStudent,
    search,
    setSearch,
    page,
    limit,
    setPage,
    setLimit,
    sortBy,
    sortOrder,
    setSortBy,
    setSortOrder,
  } = useStudentStore();

  const { showToast, ToastComponent } = useToast();

  const [loading, setLoading] = useState(true);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editStudent, setEditStudent] = useState<Student | null>(null);

  useEffect(() => {
    const loadStudents = async () => {
      try {
        const data = await studentService.getAll();
        setStudents(data);

        showToast('Students loaded successfully', 'success');
      } catch {
        showToast('Failed to load students', 'error');
      } finally {
        setLoading(false);
      }
    };

    loadStudents();
  }, []);

  const handleDelete = async (id: string) => {
    try {
      await studentService.remove(id);
      deleteStudent(id);

      showToast('Student deleted successfully', 'success');
    } catch {
      showToast('Failed to delete student', 'error');
    }
  };

  const filteredStudents = useMemo(() => {
    const q = search.trim().toLowerCase();

    return students.filter((student) => {
      const fullName =
        `${student.firstName} ${student.lastName}`.toLowerCase();

      return (
        !q ||
        fullName.includes(q) ||
        student.phone.includes(q) ||
        student.parentPhone.includes(q)
      );
    });
  }, [students, search]);

  const sortedStudents = useMemo(() => {
    return [...filteredStudents].sort((a, b) => {
      if (sortBy === 'name') {
        const aName = `${a.firstName} ${a.lastName}`;
        const bName = `${b.firstName} ${b.lastName}`;

        return sortOrder === 'asc'
          ? aName.localeCompare(bName)
          : bName.localeCompare(aName);
      }

      return sortOrder === 'asc'
        ? (a.status || '').localeCompare(b.status || '')
        : (b.status || '').localeCompare(a.status || '');
    });
  }, [filteredStudents, sortBy, sortOrder]);

  const totalPages = Math.max(
    1,
    Math.ceil(sortedStudents.length / limit),
  );

  const paginatedStudents = useMemo(() => {
    return sortedStudents.slice(
      (page - 1) * limit,
      page * limit,
    );
  }, [sortedStudents, page, limit]);

  return (
    <div className="space-y-6">
      <ToastComponent />

      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <h1 className="text-3xl font-bold">Students</h1>

        <div className="flex flex-wrap gap-3">
          <input
            type="text"
            placeholder="Search..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="border rounded-xl px-4 py-2"
          />

          <StudentFilter
            status=""
            setStatus={() => {
              // later implement
            }}
          />

          {/* SORT BY */}
          <select
            value={sortBy}
            onChange={(e) =>
              setSortBy(e.target.value as 'name' | 'status')
            }
            className="border rounded-xl px-4 py-2"
          >
            <option value="name">Name</option>
            <option value="status">Status</option>
          </select>

          {/* SORT ORDER */}
          <select
            value={sortOrder}
            onChange={(e) =>
              setSortOrder(e.target.value as 'asc' | 'desc')
            }
            className="border rounded-xl px-4 py-2"
          >
            <option value="asc">ASC</option>
            <option value="desc">DESC</option>
          </select>

          <button
            onClick={() => setIsCreateOpen(true)}
            className="bg-green-600 hover:bg-green-700 text-white px-5 py-2 rounded-xl"
          >
            + Add Student
          </button>
        </div>
      </div>

      {/* CONTENT */}
      {loading ? (
        <LoadingSpinner />
      ) : students.length === 0 ? (
        <EmptyState
          title="No students found"
          description="Create your first student to get started"
        />
      ) : (
        <>
          <StudentTable
            students={paginatedStudents}
            onEdit={(s) => setEditStudent(s)}
            onDelete={handleDelete}
          />

          <Pagination
            page={page}
            totalPages={totalPages}
            limit={limit}
            onPrev={() => page > 1 && setPage(page - 1)}
            onNext={() =>
              page < totalPages && setPage(page + 1)
            }
            onLimitChange={(newLimit) => setLimit(newLimit)}
          />
        </>
      )}

      {/* CREATE MODAL */}
      {isCreateOpen && (
        <CreateStudentModal
          onClose={() => {
            setIsCreateOpen(false);
            showToast('Student created successfully', 'success');
          }}
        />
      )}

      {/* EDIT MODAL */}
      {editStudent && (
        <EditStudentModal
          student={editStudent}
          onClose={() => {
            setEditStudent(null);
            showToast('Student updated successfully', 'success');
          }}
        />
      )}
    </div>
  );
}