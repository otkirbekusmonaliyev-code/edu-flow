'use client';

import { useEffect, useState } from 'react';
import { Course } from '@/types/course.types';
import { courseService } from '@/services/course.service';
import { useCourseStore } from '@/store/course.store';

interface Props {
  course: Course | null;
  onClose: () => void;
}

export default function EditCourseModal({ course, onClose }: Props) {
  const updateCourse = useCourseStore((s) => s.updateCourse);

  const [form, setForm] = useState({
    name: '',
    duration: 0,
    price: 0,
  });

  useEffect(() => {
    if (course) {
      setForm({
        name: course.name,
        duration: course.duration,
        price: course.price,
      });
    }
  }, [course]);

  if (!course) return null;

  const handleUpdate = async () => {
    const data = await courseService.update(course.id, form);
    updateCourse(data);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center">
      <div className="bg-white p-6 rounded-xl w-[420px]">

        <h2 className="text-xl font-bold mb-4">
          Edit Course
        </h2>

        <input
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          className="w-full border p-2 mb-2"
        />

        <input
          type="number"
          value={form.duration}
          onChange={(e) =>
            setForm({ ...form, duration: Number(e.target.value) })
          }
          className="w-full border p-2 mb-2"
        />

        <input
          type="number"
          value={form.price}
          onChange={(e) =>
            setForm({ ...form, price: Number(e.target.value) })
          }
          className="w-full border p-2 mb-2"
        />

        <div className="flex justify-end gap-2 mt-4">
          <button onClick={onClose}>Cancel</button>

          <button
            onClick={handleUpdate}
            className="bg-blue-600 text-white px-3 py-1 rounded"
          >
            Update
          </button>
        </div>

      </div>
    </div>
  );
}