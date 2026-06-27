'use client';

import { useEffect, useState } from 'react';

import { courseService } from '@/services/course.service';
import { useCourseStore } from '@/store/course.store';
import { Course } from '@/types/course.types';

import CourseTable from '@/components/courses/course-table';
import CreateCourseModal from '@/components/courses/create-course-modal';
import EditCourseModal from '@/components/courses/edit-course-modal';

export default function CoursesPage() {
  const { courses, setCourses, deleteCourse } =
    useCourseStore();

  const [loading, setLoading] = useState(true);

  const [createOpen, setCreateOpen] = useState(false);
  const [editCourse, setEditCourse] = useState<Course | null>(null);

  useEffect(() => {
    const load = async () => {
      const data = await courseService.getAll();
      setCourses(data);
      setLoading(false);
    };

    load();
  }, []);

  const handleDelete = async (id: string) => {
    await courseService.remove(id);
    deleteCourse(id);
  };

  if (loading) return <p>Loading...</p>;

  return (
    <div className="space-y-4">

      <div className="flex justify-between">
        <h1 className="text-2xl font-bold">Courses</h1>

        <button
          onClick={() => setCreateOpen(true)}
          className="bg-green-600 text-white px-4 py-2 rounded"
        >
          + Add Course
        </button>
      </div>

      <CourseTable
        courses={courses}
        onEdit={setEditCourse}
        onDelete={handleDelete}
      />

      {createOpen && (
        <CreateCourseModal onClose={() => setCreateOpen(false)} />
      )}

      {editCourse && (
        <EditCourseModal
          course={editCourse}
          onClose={() => setEditCourse(null)}
        />
      )}

    </div>
  );
}