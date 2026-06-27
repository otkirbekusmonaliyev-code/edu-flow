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

import { DashboardStats } from '@/types/dashboard.types';

interface Props {
  data: DashboardStats['monthlyStudentsGrowth'];
}

export default function GrowthChart({ data }: Props) {
  return (
    <div className="glass-card" style={{ padding: '20px' }}>
      <h2
        style={{
          fontSize: 15,
          fontWeight: 600,
          color: 'var(--foreground)',
          marginBottom: 16,
        }}
      >
        Students Growth
      </h2>

      <div style={{ width: '100%', height: 280 }}>
        <ResponsiveContainer>
          <LineChart data={data}>
            <defs>
              <linearGradient id="growthGlow" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#22d3ee" stopOpacity={0.35} />
                <stop offset="100%" stopColor="#22d3ee" stopOpacity={0} />
              </linearGradient>
            </defs>

            <CartesianGrid
              strokeDasharray="3 3"
              stroke="rgba(148, 163, 184, 0.1)"
              vertical={false}
            />

            <XAxis
              dataKey="month"
              stroke="#64748b"
              tick={{ fill: '#94a3b8', fontSize: 12 }}
              axisLine={{ stroke: 'rgba(148, 163, 184, 0.15)' }}
              tickLine={false}
            />

            <YAxis
              stroke="#64748b"
              tick={{ fill: '#94a3b8', fontSize: 12 }}
              axisLine={false}
              tickLine={false}
            />

            <Tooltip
              contentStyle={{
                background: '#0d1424',
                border: '1px solid rgba(34, 211, 238, 0.3)',
                borderRadius: 10,
                color: '#f8fafc',
                boxShadow: '0 8px 24px rgba(0, 0, 0, 0.5)',
              }}
              labelStyle={{ color: '#94a3b8' }}
            />

            <Line
              type="monotone"
              dataKey="count"
              stroke="#22d3ee"
              strokeWidth={2.5}
              dot={{ fill: '#22d3ee', r: 4, strokeWidth: 0 }}
              activeDot={{ r: 6, fill: '#22d3ee', stroke: '#0d1424', strokeWidth: 2 }}
              fill="url(#growthGlow)"
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}