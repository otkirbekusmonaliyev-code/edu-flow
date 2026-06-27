'use client';

interface StudentDialogProps {
  open: boolean;
  title: string;
  children: React.ReactNode;
}

export default function StudentDialog({
  open,
  title,
  children,
}: StudentDialogProps) {
  if (!open) return null;

  return (
    <div
      className="
      fixed
      inset-0
      bg-black/50
      flex
      items-center
      justify-center
      "
    >
      <div
        className="
        w-[600px]
        rounded-xl
        bg-white
        p-6
        "
      >
        <h2 className="mb-5 text-2xl font-bold">
          {title}
        </h2>

        {children}
      </div>
    </div>
  );
}