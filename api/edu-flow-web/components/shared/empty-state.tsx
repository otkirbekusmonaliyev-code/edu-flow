interface EmptyStateProps {
  title: string;
  description?: string;
}

export default function EmptyState({
  title,
  description,
}: EmptyStateProps) {
  return (
    <div className="rounded-xl bg-white p-10 text-center shadow">

      <h3 className="text-xl font-semibold">
        {title}
      </h3>

      {description && (
        <p className="mt-2 text-gray-500">
          {description}
        </p>
      )}

    </div>
  );
}