import { create } from 'zustand';

interface ReportState {
  reports: any[];

  setReports: (
    reports: any[],
  ) => void;
}

export const useReportStore =
  create<ReportState>((set) => ({
    reports: [],

    setReports: (reports) =>
      set({
        reports,
      }),
  }));