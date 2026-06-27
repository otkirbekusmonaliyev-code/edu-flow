'use client';

import { Group } from '@/types/group.types';

interface Props {
  groups: Group[];
  onEdit: (group: Group) => void;
  onDelete: (id: string) => void;
}

export default function GroupTable({
  groups,
  onEdit,
  onDelete,
}: Props) {
  if (!groups.length) {
    return (
      <div className="bg-white p-8 rounded-xl text-center">
        <h2 className="font-semibold">No groups found</h2>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow overflow-x-auto">
      <table className="w-full">

        <thead className="bg-gray-100">
          <tr>
            <th className="p-4 text-left">Name</th>
            <th className="p-4 text-left">Max Students</th>
            <th className="p-4 text-left">Status</th>
            <th className="p-4 text-center">Actions</th>
          </tr>
        </thead>

        <tbody>
          {groups.map((g) => (
            <tr key={g.id} className="border-b">

              <td className="p-4 font-medium">
                {g.name}
              </td>

              <td className="p-4">
                {g.maxStudents}
              </td>

              <td className="p-4">
                {g.isActive ? (
                  <span className="text-green-600">Active</span>
                ) : (
                  <span className="text-red-600">Inactive</span>
                )}
              </td>

              <td className="p-4 text-center space-x-2">
                <button
                  onClick={() => onEdit(g)}
                  className="px-3 py-1 bg-blue-600 text-white rounded"
                >
                  Edit
                </button>

                <button
                  onClick={() => onDelete(g.id)}
                  className="px-3 py-1 bg-red-600 text-white rounded"
                >
                  Delete
                </button>
              </td>

            </tr>
          ))}
        </tbody>

      </table>
    </div>
  );
}