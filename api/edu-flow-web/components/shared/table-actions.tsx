interface TableActionsProps {
  onEdit: () => void;
  onDelete: () => void;
}

export default function TableActions({
  onEdit,
  onDelete,
}: TableActionsProps) {
  return (
    <div className="flex gap-2">

      <button
        onClick={onEdit}
        className="rounded bg-blue-600 px-3 py-1 text-white"
      >
        Edit
      </button>

      <button
        onClick={onDelete}
        className="rounded bg-red-600 px-3 py-1 text-white"
      >
        Delete
      </button>

    </div>
  );
}