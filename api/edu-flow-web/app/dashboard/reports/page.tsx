'use client';

import {
  useEffect,
  useState,
} from 'react';

import ReportCard from '@/components/reports/report-card';

import ReportFilter from '@/components/reports/report-filter';

import ReportTable from '@/components/reports/report-table';

import { reportService } from '@/services/report.service';

import { useReportStore } from '@/store/report-store';

export default function ReportsPage() {
  const reports =
    useReportStore(
      (s) => s.reports,
    );

  const setReports =
    useReportStore(
      (s) => s.setReports,
    );

  const [search, setSearch] =
    useState('');

  useEffect(() => {
    const loadReports =
      async () => {
        const data =
          await reportService.getAll();

        setReports(data);
      };

    loadReports();
  }, []);

  const filteredReports =
    reports.filter((report) =>
      JSON.stringify(report)
        .toLowerCase()
        .includes(
          search.toLowerCase(),
        ),
    );

  return (
    <div className="space-y-8">

      <div className="grid gap-5 md:grid-cols-3">

        <ReportCard
          title="Total Revenue"
          value="$12000"
        />

        <ReportCard
          title="Students"
          value={150}
        />

        <ReportCard
          title="Teachers"
          value={18}
        />

      </div>

      <ReportFilter
        value={search}
        onChange={setSearch}
      />

      <ReportTable
        reports={
          filteredReports
        }
      />

    </div>
  );
}