'use client';

import { useEffect, useState } from 'react';
import { Group } from '@/types/group.types';
import { groupService } from '@/services/group.service';
import { useGroupStore } from '@/store/group.store';

interface Props {
  group: Group | null;
  onClose: () => void;
}

export default function EditGroupModal({ group, onClose }: Props) {
  const updateGroup = useGroupStore((s) => s.updateGroup);

  const [form, setForm] = useState({
    name: '',
    maxStudents: 0,
    isActive: true,
  });

  useEffect(() => {
    if (group) {
      setForm({
        name: group.name,
        maxStudents: group.maxStudents,
        isActive: group.isActive,
      });
    }
  }, [group]);

  if (!group) return null;

  const handleUpdate = async () => {
    const data = await groupService.update(group.id, form);
    updateGroup(data);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center">

      <div className="bg-white p-6 rounded-xl w-[420px]">

        <h2 className="text-xl font-bold mb-4">
          Edit Group
        </h2>

        <input
          value={form.name}
          onChange={(e) =>
            setForm({ ...form, name: e.target.value })
          }
          className="w-full border p-2 mb-2"
        />

        <input
          type="number"
          value={form.maxStudents}
          onChange={(e) =>
            setForm({
              ...form,
              maxStudents: Number(e.target.value),
            })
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