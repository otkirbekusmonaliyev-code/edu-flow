interface Column<T> {
  key: keyof T;
  title: string;
}

interface DataTableProps<T> {
  columns: Column<T>[];
  data: T[];
}

export default function DataTable<T>({
  columns,
  data,
}: DataTableProps<T>) {
  return (
    <div className="rounded-xl bg-white shadow">

      <table className="w-full">

        <thead>

          <tr className="border-b">

            {columns.map((column) => (
              <th
                key={String(column.key)}
                className="p-4 text-left"
              >
                {column.title}
              </th>
            ))}

          </tr>

        </thead>

        <tbody>

          {data.map((row, index) => (
            <tr
              key={index}
              className="border-b"
            >
              {columns.map((column) => (
                <td
                  key={String(column.key)}
                  className="p-4"
                >
                  {String(row[column.key])}
                </td>
              ))}
            </tr>
          ))}

        </tbody>

      </table>

    </div>
  );
}