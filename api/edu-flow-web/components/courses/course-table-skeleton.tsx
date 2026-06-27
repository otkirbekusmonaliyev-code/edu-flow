export default function CourseTableSkeleton() {
  return (
    <div className="animate-pulse bg-white rounded-xl p-6">
      <div className="h-6 bg-gray-200 mb-4 w-1/3 rounded" />
      <div className="space-y-3">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-10 bg-gray-100 rounded"
          />
        ))}
      </div>
    </div>
  );
}