'use client';

import {
  BarChart,
  XAxis,
  YAxis,
  Tooltip,
  Bar,
  ResponsiveContainer,
} from 'recharts';

const data = [
  {
    month: 'Jan',
    revenue: 300,
  },
  {
    month: 'Feb',
    revenue: 800,
  },
  {
    month: 'Mar',
    revenue: 1200,
  },
  {
    month: 'Apr',
    revenue: 1700,
  },
];

export default function RevenueChart() {
  return (
    <div className="rounded-2xl bg-white p-5 shadow">

      <h2 className="mb-5 text-xl font-bold">
        Revenue
      </h2>

      <ResponsiveContainer
        width="100%"
        height={300}
      >
        <BarChart data={data}>
          <XAxis dataKey="month" />

          <YAxis />

          <Tooltip />

          <Bar
            dataKey="revenue"
            fill="#16a34a"
          />
        </BarChart>
      </ResponsiveContainer>

    </div>
  );
}