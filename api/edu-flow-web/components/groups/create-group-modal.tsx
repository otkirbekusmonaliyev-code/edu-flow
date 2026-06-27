'use client';

import { useState } from 'react';
import { groupService } from '@/services/group.service';
import { useGroupStore } from '@/store/group.store';

interface Props {
  onClose: () => void;
}

export default function CreateGroupModal({ onClose }: Props) {
  const addGroup = useGroupStore((s) => s.addGroup);

  const [form, setForm] = useState({
    name: '',
    courseId: '',
    teacherId: '',
    maxStudents: 20,
  });

  const handleSubmit = async () => {
    const data = await groupService.create(form);
    addGroup(data);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center">

      <div className="bg-white p-6 rounded-xl w-[420px]">

        <h2 className="text-xl font-bold mb-4">
          Create Group
        </h2>

        <input
          placeholder="Group name"
          className="w-full border p-2 mb-2"
          onChange={(e) =>
            setForm({ ...form, name: e.target.value })
          }
        />

        <input
          placeholder="Course ID"
          className="w-full border p-2 mb-2"
          onChange={(e) =>
            setForm({ ...form, courseId: e.target.value })
          }
        />

        <input
          placeholder="Teacher ID"
          className="w-full border p-2 mb-2"
          onChange={(e) =>
            setForm({ ...form, teacherId: e.target.value })
          }
        />

        <input
          type="number"
          placeholder="Max Students"
          className="w-full border p-2 mb-2"
          onChange={(e) =>
            setForm({
              ...form,
              maxStudents: Number(e.target.value),
            })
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