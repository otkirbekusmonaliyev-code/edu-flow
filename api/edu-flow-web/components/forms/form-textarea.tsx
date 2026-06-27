interface FormTextareaProps {
  label: string;
  error?: string;
  placeholder?: string;
}

export default function FormTextarea({
  label,
  error,
  placeholder,
}: FormTextareaProps) {
  return (
    <div className="space-y-2">

      <label className="text-sm font-medium">
        {label}
      </label>

      <textarea
        placeholder={placeholder}
        className="
        min-h-32
        w-full
        rounded-xl
        border
        p-3
        outline-none
        focus:ring-2
        focus:ring-blue-500
        "
      />

      {error && (
        <p className="text-sm text-red-500">
          {error}
        </p>
      )}

    </div>
  );
}