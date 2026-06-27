interface Props {
  title: string;
  description?: string;
}

export default function EmptyState({ title, description }: Props) {
  return (
    <div className="text-center py-12 text-gray-500">

      <h2 className="text-lg font-semibold text-gray-700">
        {title}
      </h2>

      {description && (
        <p className="mt-2 text-sm text-gray-500">
          {description}
        </p>
      )}

    </div>
  );
}