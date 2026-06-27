'use client';

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';

import { MonthlyIncome } from '@/types/analytics.types';

interface Props {
  data: MonthlyIncome[];
}

export default function IncomeChart({ data }: Props) {
  return (
    <div className="bg-white p-4 rounded-xl shadow">

      <h2 className="font-semibold mb-4">
        Monthly Income
      </h2>

      <div className="h-[300px]">

        <ResponsiveContainer width="100%" height="100%">

          <LineChart data={data}>

            <CartesianGrid strokeDasharray="3 3" />

            <XAxis dataKey="month" />

            <YAxis />

            <Tooltip />

            <Line
              type="monotone"
              dataKey="income"
              stroke="#22c55e"
              strokeWidth={3}
            />

          </LineChart>

        </ResponsiveContainer>

      </div>

    </div>
  );
}