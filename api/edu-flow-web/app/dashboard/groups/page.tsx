'use client';

import { useEffect, useState } from 'react';

import { groupService } from '@/services/group.service';
import { useGroupStore } from '@/store/group.store';
import { Group } from '@/types/group.types';

import GroupTable from '@/components/groups/group-table';
import CreateGroupModal from '@/components/groups/create-group-modal';
import EditGroupModal from '@/components/groups/edit-group-modal';

export default function GroupsPage() {
  const { groups, setGroups, deleteGroup } = useGroupStore();

  const [loading, setLoading] = useState(true);

  const [createOpen, setCreateOpen] = useState(false);
  const [editGroup, setEditGroup] = useState<Group | null>(null);

  useEffect(() => {
    const load = async () => {
      const data = await groupService.getAll();
      setGroups(data);
      setLoading(false);
    };

    load();
  }, []);

  const handleDelete = async (id: string) => {
    await groupService.remove(id);
    deleteGroup(id);
  };

  if (loading) return <p>Loading...</p>;

  return (
    <div className="space-y-4">

      <div className="flex justify-between">
        <h1 className="text-2xl font-bold">Groups</h1>

        <button
          onClick={() => setCreateOpen(true)}
          className="bg-green-600 text-white px-4 py-2 rounded"
        >
          + Add Group
        </button>
      </div>

      <GroupTable
        groups={groups}
        onEdit={setEditGroup}
        onDelete={handleDelete}
      />

      {createOpen && (
        <CreateGroupModal onClose={() => setCreateOpen(false)} />
      )}

      {editGroup && (
        <EditGroupModal
          group={editGroup}
          onClose={() => setEditGroup(null)}
        />
      )}

    </div>
  );
}