export default function StudentTableSkeleton() {
  return (
    <div className="space-y-3">

      {Array.from({ length: 8 }).map((_, index) => (
        <div
          key={index}
          className="h-14 rounded-xl bg-gray-200 animate-pulse"
        />
      ))}

    </div>
  );
}