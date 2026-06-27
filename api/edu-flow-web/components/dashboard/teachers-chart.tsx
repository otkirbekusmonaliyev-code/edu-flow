'use client';

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
} from 'recharts';

const data = [
  {
    name: 'Active',
    value: 15,
  },
  {
    name: 'Inactive',
    value: 3,
  },
];

const COLORS = [
  '#22c55e',
  '#ef4444',
];

export default function TeachersChart() {
  return (
    <div className="rounded-2xl bg-white p-5 shadow">

      <h2 className="mb-5 text-xl font-bold">
        Teachers Status
      </h2>

      <PieChart width={350} height={250}>
        <Pie
          data={data}
          dataKey="value"
        >
          {data.map(
            (_, index) => (
              <Cell
                key={index}
                fill={
                  COLORS[index]
                }
              />
            ),
          )}
        </Pie>

        <Tooltip />
      </PieChart>

    </div>
  );
}