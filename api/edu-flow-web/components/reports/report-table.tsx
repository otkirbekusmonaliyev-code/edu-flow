interface ReportTableProps {
  reports: any[];
}

export default function ReportTable({
  reports,
}: ReportTableProps) {
  return (
    <div className="rounded-2xl bg-white shadow">

      <table className="w-full">

        <thead>

          <tr className="border-b">

            <th>Name</th>

            <th>Value</th>

          </tr>

        </thead>

        <tbody>

          {reports.map(
            (report, index) => (
              <tr
                key={index}
                className="border-b"
              >
                <td>{report.name}</td>

                <td>{report.value}</td>

              </tr>
            ),
          )}

        </tbody>

      </table>

    </div>
  );
}