'use client';

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';

import { StudentGrowth } from '@/types/analytics.types';

interface Props {
  data: StudentGrowth[];
}

export default function StudentGrowthChart({
  data,
}: Props) {
  return (
    <div className="bg-white p-4 rounded-xl shadow">

      <h2 className="font-semibold mb-4">
        Student Growth
      </h2>

      <div className="h-[300px]">

        <ResponsiveContainer width="100%" height="100%">

          <BarChart data={data}>

            <CartesianGrid strokeDasharray="3 3" />

            <XAxis dataKey="month" />

            <YAxis />

            <Tooltip />

            <Bar dataKey="students" fill="#3b82f6" />

          </BarChart>

        </ResponsiveContainer>

      </div>

    </div>
  );
}