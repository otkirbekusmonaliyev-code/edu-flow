interface FormSelectProps {
  label: string;
  error?: string;
  options: {
    value: string;
    label: string;
  }[];
}

export default function FormSelect({
  label,
  error,
  options,
}: FormSelectProps) {
  return (
    <div className="space-y-2">

      <label className="text-sm font-medium">
        {label}
      </label>

      <select
        className="
        w-full
        rounded-xl
        border
        p-3
        outline-none
        focus:ring-2
        focus:ring-blue-500
        "
      >
        {options.map((option) => (
          <option
            key={option.value}
            value={option.value}
          >
            {option.label}
          </option>
        ))}
      </select>

      {error && (
        <p className="text-sm text-red-500">
          {error}
        </p>
      )}

    </div>
  );
}