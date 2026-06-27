'use client';

export default function DashboardGrid({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div
      className="
      grid
      gap-5

      sm:grid-cols-1

      md:grid-cols-2

      lg:grid-cols-4
      "
    >
      {children}
    </div>
  );
}