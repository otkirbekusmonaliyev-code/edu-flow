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
  { month: 'Jan', revenue: 1000 },
  { month: 'Feb', revenue: 2000 },
  { month: 'Mar', revenue: 1500 },
  { month: 'Apr', revenue: 3000 },
  { month: 'May', revenue: 4500 },
];

export default function RevenueChart() {
  return (
    <div className="rounded-xl bg-white p-5 shadow">

      <h2 className="mb-5 text-xl font-semibold">
        Revenue
      </h2>

      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={data}>
          <XAxis dataKey="month" />
          <YAxis />
          <Tooltip />
          <Line
            type="monotone"
            dataKey="revenue"
          />
        </LineChart>
      </ResponsiveContainer>

    </div>
  );
}