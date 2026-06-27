'use client';

import { groupService } from '@/services/group.service';
import { useGroupStore } from '@/store/group.store';

export default function DeleteGroupModal({
  groupId,
  onClose,
}: {
  groupId: string;
  onClose: () => void;
}) {
  const deleteGroup = useGroupStore((s) => s.deleteGroup);

  const handleDelete = async () => {
    await groupService.remove(groupId);
    deleteGroup(groupId);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center">
      <div className="bg-white p-6 rounded-xl">

        <h2 className="text-lg font-bold">
          Delete group?
        </h2>

        <div className="flex gap-2 mt-4">

          <button
            onClick={onClose}
            className="px-3 py-2 border"
          >
            Cancel
          </button>

          <button
            onClick={handleDelete}
            className="px-3 py-2 bg-red-600 text-white"
          >
            Delete
          </button>

        </div>

      </div>
    </div>
  );
}