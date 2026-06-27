'use client';

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

const data = [
  {
    month: 'Jan',
    students: 15,
  },
  {
    month: 'Feb',
    students: 25,
  },
  {
    month: 'Mar',
    students: 38,
  },
  {
    month: 'Apr',
    students: 50,
  },
];

export default function StudentsChart() {
  return (
    <div className="rounded-2xl bg-white p-5 shadow">

      <h2 className="mb-5 text-xl font-bold">
        Students Growth
      </h2>

      <ResponsiveContainer
        width="100%"
        height={300}
      >
        <LineChart data={data}>
          <XAxis dataKey="month" />

          <YAxis />

          <Tooltip />

          <Line
            dataKey="students"
            stroke="#2563eb"
          />
        </LineChart>
      </ResponsiveContainer>

    </div>
  );
}