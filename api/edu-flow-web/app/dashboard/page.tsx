'use client';

import { useEffect, useState } from 'react';

import { dashboardService } from '@/services/dashboard.service';
import { DashboardStats } from '@/types/dashboard.types';

import StatCard from '@/components/dashboard/stat-card';
import GrowthChart from '@/components/dashboard/growth-chart';
import RecentPayments from '@/components/dashboard/recent-payments';

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);

        const data = {
          totalStudents: 10,
          totalTeachers: 3,
          totalCourses: 5,
          totalGroups: 2,
          totalPayments: 1200,
          monthlyIncome: 400,
          recentPayments: [],
          monthlyStudentsGrowth: [
            { month: 'Jan', count: 2 },
            { month: 'Feb', count: 4 },
            { month: 'Mar', count: 3 },
            { month: 'Apr', count: 6 },
            { month: 'May', count: 5 },
            { month: 'Jun', count: 10 },
          ],
        };

        setStats(data);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  if (loading) {
    return (
      <div style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div
          style={{
            height: 24,
            width: 160,
            background: 'var(--background-card)',
            borderRadius: 8,
            opacity: 0.6,
          }}
        />

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: 16,
          }}
        >
          {[...Array(4)].map((_, i) => (
            <div
              key={i}
              className="glass-card"
              style={{ height: 96, opacity: 0.5 }}
            />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ padding: 24 }}>
        <div
          className="glass-card"
          style={{
            padding: 16,
            color: '#f87171',
            borderColor: 'rgba(248, 113, 113, 0.3)',
          }}
        >
          {error}
        </div>
      </div>
    );
  }

  if (!stats) {
    return (
      <div style={{ padding: 24, color: 'var(--foreground-dim)' }}>
        No dashboard data available
      </div>
    );
  }

  return (
    <div style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div>
        <h1
          className="glow-text-blue"
          style={{ fontSize: 26, fontWeight: 700, margin: 0 }}
        >
          Dashboard
        </h1>
        <p style={{ color: 'var(--foreground-dim)', fontSize: 14, marginTop: 4 }}>
          EduFlow boshqaruv markazi
        </p>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: 16,
        }}
      >
        <StatCard title="Students" value={stats.totalStudents} accent="blue" />
        <StatCard title="Teachers" value={stats.totalTeachers} accent="aqua" />
        <StatCard title="Courses" value={stats.totalCourses} accent="blue" />
        <StatCard title="Groups" value={stats.totalGroups} accent="aqua" />
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: 16,
        }}
      >
        <StatCard
          title="Total Payments"
          value={`$${stats.totalPayments}`}
          accent="green"
        />
        <StatCard
          title="Monthly Income"
          value={`$${stats.monthlyIncome}`}
          accent="green"
        />
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: 16,
        }}
      >
        <GrowthChart data={stats.monthlyStudentsGrowth} />
        <RecentPayments payments={stats.recentPayments} />
      </div>
    </div>
  );
}