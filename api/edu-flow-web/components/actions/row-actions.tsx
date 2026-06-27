'use client';

import EditButton from './edit-button';
import DeleteButton from './delete-button';

interface RowActionsProps {
  editUrl: string;
  onDelete: () => void;
}

export default function RowActions({
  editUrl,
  onDelete,
}: RowActionsProps) {
  return (
    <div className="flex gap-2">

      <EditButton
        href={editUrl}
      />

      <DeleteButton
        onDelete={onDelete}
      />

    </div>
  );
}