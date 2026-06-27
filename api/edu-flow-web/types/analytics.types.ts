export interface MonthlyIncome {
  month: string;
  income: number;
}

export interface StudentGrowth {
  month: string;
  students: number;
}

export interface AnalyticsData {
  monthlyIncome: MonthlyIncome[];
  studentGrowth: StudentGrowth[];
}