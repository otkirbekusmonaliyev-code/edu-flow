'use client';

import { useState } from 'react';
import { courseService } from '@/services/course.service';
import { useCourseStore } from '@/store/course.store';

interface Props {
  onClose: () => void;
}

export default function CreateCourseModal({ onClose }: Props) {
  const addCourse = useCourseStore((s) => s.addCourse);

  const [form, setForm] = useState({
    name: '',
    description: '',
    duration: 1,
    price: 0,
  });

  const handleSubmit = async () => {
    const data = await courseService.create(form);
    addCourse(data);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center">
      <div className="bg-white p-6 rounded-xl w-[420px]">

        <h2 className="text-xl font-bold mb-4">
          Create Course
        </h2>

        <input
          placeholder="Name"
          className="w-full border p-2 mb-2"
          onChange={(e) => setForm({ ...form, name: e.target.value })}
        />

        <input
          placeholder="Duration"
          type="number"
          className="w-full border p-2 mb-2"
          onChange={(e) =>
            setForm({ ...form, duration: Number(e.target.value) })
          }
        />

        <input
          placeholder="Price"
          type="number"
          className="w-full border p-2 mb-2"
          onChange={(e) =>
            setForm({ ...form, price: Number(e.target.value) })
          }
        />

        <div className="flex justify-end gap-2 mt-4">
          <button onClick={onClose}>Cancel</button>

          <button
            onClick={handleSubmit}
            className="bg-green-600 text-white px-3 py-1 rounded"
          >
            Save
          </button>
        </div>

      </div>
    </div>
  );
}