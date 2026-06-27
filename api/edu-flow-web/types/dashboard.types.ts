export interface RecentPayment {
  id: string;
  amount: number;
  createdAt: string;
}

export interface DashboardStats {
  totalStudents: number;
  totalTeachers: number;
  totalCourses: number;
  totalGroups: number;

  totalPayments: number;
  monthlyIncome: number;

  recentPayments: RecentPayment[];

  monthlyStudentsGrowth: {
    month: string;
    count: number;
  }[];
}