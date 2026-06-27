import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class DashboardService {
  constructor(private prisma: PrismaService) {}

  async getStats() {
    const [
      totalStudents,
      totalTeachers,
      totalCourses,
      totalGroups,
      totalPayments,
      monthlyIncome,
      recentPayments,
    ] = await Promise.all([
      this.prisma.student.count(),
      this.prisma.teacher.count(),
      this.prisma.course.count(),
      this.prisma.group.count(),

      this.prisma.payment.aggregate({
        _sum: { amount: true },
      }),

      this.prisma.payment.aggregate({
        _sum: { amount: true },
        where: {
          createdAt: {
            gte: new Date(
              new Date().getFullYear(),
              new Date().getMonth(),
              1,
            ),
          },
        },
      }),

      this.prisma.payment.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          amount: true,
          createdAt: true,
        },
      }),
    ]);

    return {
      totalStudents,
      totalTeachers,
      totalCourses,
      totalGroups,
      totalPayments: totalPayments._sum.amount || 0,
      monthlyIncome: monthlyIncome._sum.amount || 0,
      recentPayments,
    };
  }
}