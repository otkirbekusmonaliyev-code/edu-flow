// api/src/reports/reports.service.ts
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ReportsService {
  constructor(private prisma: PrismaService) {}

  async create(dto: any, data: any) {
    return this.prisma.report.create({
      data: {
        ...dto,
        data,
      },
    });
  }

  async findAll() {
    return this.prisma.report.findMany({
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async findOne(id: string) {
    return this.prisma.report.findUnique({
      where: { id },
    });
  }

  async generateIncomeReport() {
    const payments = await this.prisma.payment.findMany();
    const total = payments.reduce((sum, payment) => sum + payment.amount, 0);

    return this.create(
      {
        title: 'Monthly Income Report',
        type: 'INCOME',
      },
      {
        totalIncome: total,
        paymentsCount: payments.length,
        payments,
      },
    );
  }

  async generateAttendanceReport() {
    const attendances = await this.prisma.attendance.findMany();

    // ✅ status bo'yicha tekshirish
    const present = attendances.filter((a) => a.status === 'PRESENT').length;
    const absent = attendances.filter((a) => a.status === 'ABSENT').length;
    const late = 0; // Hozircha late qo'llab-quvvatlanmaydi

    return this.create(
      {
        title: 'Attendance Report',
        type: 'ATTENDANCE',
      },
      {
        present,
        absent,
        late,
        total: attendances.length,
      },
    );
  }

  async generateDebtReport() {
    const payments = await this.prisma.payment.findMany({
      include: {
        student: true,
      },
    });

    const totalDebt = payments.reduce((sum, payment) => sum + payment.amount, 0);

    return this.create(
      {
        title: 'Debt Report',
        type: 'DEBTORS',
      },
      {
        totalDebt,
        count: payments.length,
        list: payments,
      },
    );
  }
}