import {
  Injectable,
  BadRequestException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class PaymentsService {
  constructor(
    private prisma: PrismaService,
  ) { }

  async create(dto: any) {
    const student =
      await this.prisma.student.findUnique({
        where: {
          id: dto.studentId,
        },
      });

    if (!student) {
      throw new BadRequestException(
        'Student not found',
      );
    }

    return this.prisma.payment.create({
      data: {
        studentId: dto.studentId,
        amount: dto.amount,
        paymentDate: dto.paymentDate,
        method: dto.method,
        paidBy: dto.paidBy,
        comment: dto.comment,
      },

      include: {
        student: true,
      },
    });
  }

  async findAll(query: any) {
    const page =
      Number(query.page) || 1;

    const limit =
      Number(query.limit) || 10;

    return this.prisma.payment.findMany({
      skip: (page - 1) * limit,

      take: limit,

      orderBy: {
        createdAt: 'desc',
      },

      include: {
        student: true,
      },
    });
  }

  async findOne(id: string) {
    return this.prisma.payment.findUnique({
      where: {
        id,
      },

      include: {
        student: true,
      },
    });
  }

  async update(
    id: string,
    dto: any,
  ) {
    return this.prisma.payment.update({
      where: {
        id,
      },

      data: {
        amount: dto.amount,
        paymentDate: dto.paymentDate,
        method: dto.method,
        paidBy: dto.paidBy,
        comment: dto.comment,
      },
    });
  }

  async remove(id: string) {
    return this.prisma.payment.delete({
      where: {
        id,
      },
    });
  }

  async getTotalIncome() {
    const result = await this.prisma.payment.aggregate({
      _sum: {
        amount: true,
      },
    });

    return {
      totalIncome: result._sum?.amount || 0,
    };
  }

  /**
   * Qarzdor talabalar ro'yxatini hisoblaydi.
   *
   * Mantiq:
   * - Har bir faol talaba uchun, guruhga qo'shilgan sanadan
   *   hozirgi kungacha necha oy o'tganini hisoblaymiz.
   * - Kursning narxi (price) oylik to'lov miqdori deb olinadi.
   * - expectedAmount = price * o'tgan oylar soni
   * - paidAmount = shu talabaning barcha to'lovlari yig'indisi
   * - Agar paidAmount < expectedAmount bo'lsa, talaba qarzdor.
   */
  async getDebtors() {
    const students = await this.prisma.student.findMany({
      where: {
        isActive: true,
        deletedAt: null,
        groupId: { not: null },
      },
      include: {
        group: {
          include: {
            course: true,
          },
        },
        payments: true,
      },
    });

    const now = new Date();

    const debtors = students
      .map((student) => {
        const group = student.group;
        const course = group?.course;

        if (!group || !course) {
          return null;
        }

        const monthsElapsed = this.getMonthsElapsed(
          group.startDate,
          now,
        );

        const expectedAmount =
          course.price * Math.max(monthsElapsed, 1);

        const paidAmount = student.payments.reduce(
          (sum, payment) => sum + payment.amount,
          0,
        );

        const debtAmount = expectedAmount - paidAmount;

        if (debtAmount <= 0) {
          return null;
        }

        return {
          studentId: student.id,
          firstName: student.firstName,
          lastName: student.lastName,
          phone: student.phone,
          groupId: group.id,
          groupName: group.name,
          courseName: course.name,
          monthsElapsed,
          expectedAmount,
          paidAmount,
          debtAmount,
        };
      })
      .filter((entry): entry is NonNullable<typeof entry> => entry !== null)
      .sort((a, b) => b.debtAmount - a.debtAmount);

    return {
      total: debtors.length,
      totalDebtAmount: debtors.reduce(
        (sum, d) => sum + d.debtAmount,
        0,
      ),
      debtors,
    };
  }

  /**
   * Ikki sana orasidagi to'liq oylar sonini hisoblaydi.
   * Kamida 1 oy deb hisoblanadi (yangi qo'shilgan talaba ham
   * birinchi oy uchun to'lashi kerak bo'ladi).
   */
  private getMonthsElapsed(startDate: Date, endDate: Date): number {
    const start = new Date(startDate);

    let months =
      (endDate.getFullYear() - start.getFullYear()) * 12 +
      (endDate.getMonth() - start.getMonth());

    if (endDate.getDate() >= start.getDate()) {
      months += 1;
    }

    return Math.max(months, 1);
  }
}