interface ReportCardProps {
  title: string;

  value: number | string;
}

export default function ReportCard({
  title,
  value,
}: ReportCardProps) {
  return (
    <div
      className="
      rounded-2xl
      bg-white
      p-5
      shadow
      "
    >
      <h3 className="text-gray-500">
        {title}
      </h3>

      <h2 className="mt-3 text-3xl font-bold">
        {value}
      </h2>
    </div>
  );
}