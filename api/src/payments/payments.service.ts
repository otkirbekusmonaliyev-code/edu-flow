// api/src/payments/payments.service.ts
import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class PaymentsService {
  constructor(private prisma: PrismaService) {}

  // ── FIND ALL ──
  async findAll(query: any) {
    const page = Number(query.page) || 1;
    const limit = Number(query.limit) || 20;
    const skip = (page - 1) * limit;
    const search = query.search as string | undefined;
    const type = query.type as string | undefined;
    const status = query.status as string | undefined;
    const startDate = query.startDate ? new Date(query.startDate) : undefined;
    const endDate = query.endDate ? new Date(query.endDate) : undefined;

    const where: any = {};

    // ✅ type filter - faqat agar type mavjud bo'lsa
    if (type) {
      where.type = type;
    }

    if (status) {
      where.status = status;
    }

    if (search) {
      where.OR = [
        { student: { firstName: { contains: search, mode: 'insensitive' } } },
        { student: { lastName: { contains: search, mode: 'insensitive' } } },
        { comment: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (startDate) {
      where.paymentDate = { gte: startDate };
    }

    if (endDate) {
      where.paymentDate = { ...where.paymentDate, lte: endDate };
    }

    const [data, total] = await Promise.all([
      this.prisma.payment.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          student: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              phone: true,
              group: {
                select: {
                  id: true,
                  name: true,
                  course: { select: { id: true, name: true, price: true } },
                },
              },
            },
          },
        },
      }),
      this.prisma.payment.count({ where }),
    ]);

    return { data, total, page, limit, lastPage: Math.ceil(total / limit) };
  }

  // ── FIND ONE ──
  async findOne(id: string) {
    const payment = await this.prisma.payment.findUnique({
      where: { id },
      include: {
        student: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            phone: true,
          },
        },
      },
    });

    if (!payment) {
      throw new NotFoundException('To\'lov topilmadi');
    }

    return payment;
  }

  // ── CREATE ──
  async create(dto: any) {
    const { type, studentId, teacherId, description, amount, method, paymentDate, comment } = dto;

    // Validatsiya
    if (!amount || Number(amount) <= 0) {
      throw new BadRequestException('Miqdor kiriting');
    }

    // STUDENT_INCOME uchun studentId tekshirish
    if (type === 'STUDENT_INCOME') {
      if (!studentId) {
        throw new BadRequestException('Talaba tanlash majburiy');
      }

      const student = await this.prisma.student.findUnique({
        where: { id: studentId },
      });

      if (!student) {
        throw new NotFoundException('Talaba topilmadi');
      }
    }

    // TEACHER_EXPENSE uchun teacherId tekshirish
    if (type === 'TEACHER_EXPENSE') {
      if (!teacherId) {
        throw new BadRequestException('O\'qituvchi tanlash majburiy');
      }

      const teacher = await this.prisma.teacher.findUnique({
        where: { id: teacherId },
      });

      if (!teacher) {
        throw new NotFoundException('O\'qituvchi topilmadi');
      }
    }

    // OTHER_EXPENSE uchun description tekshirish
    if (type === 'OTHER_EXPENSE') {
      if (!description || !description.trim()) {
        throw new BadRequestException('Tavsif kiritish majburiy');
      }
    }

    let finalComment = comment || null;
    if (type === 'OTHER_EXPENSE' && description) {
      finalComment = description.trim();
    }
    if (type === 'TEACHER_EXPENSE' && teacherId) {
      const teacher = await this.prisma.teacher.findUnique({
        where: { id: teacherId },
        select: { firstName: true, lastName: true },
      });
      if (teacher) {
        finalComment = `${teacher.firstName} ${teacher.lastName} - ${comment || 'To\'lov'}`;
      }
    }

    // ✅ Payment yaratish
    const paymentData: any = {
      type: type || 'STUDENT_INCOME',
      amount: Number(amount),
      method: method || 'CASH',
      paymentDate: paymentDate ? new Date(paymentDate) : new Date(),
      comment: finalComment,
      status: 'PENDING',
    };

    if (type === 'STUDENT_INCOME') {
      paymentData.studentId = studentId;
    }

    const payment = await this.prisma.payment.create({
      data: paymentData,
      include: {
        student: type === 'STUDENT_INCOME' ? {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            phone: true,
          },
        } : false,
      },
    });

    return payment;
  }

  // ── UPDATE ──
  async update(id: string, dto: any) {
    const payment = await this.prisma.payment.findUnique({ where: { id } });

    if (!payment) {
      throw new NotFoundException('To\'lov topilmadi');
    }

    if (payment.status !== 'PENDING') {
      throw new BadRequestException('Faqat kutilayotgan to\'lovlarni tahrirlash mumkin');
    }

    const updateData: any = {
      type: dto.type || undefined,
      amount: dto.amount ? Number(dto.amount) : undefined,
      method: dto.method || undefined,
      paymentDate: dto.paymentDate ? new Date(dto.paymentDate) : undefined,
      comment: dto.comment || undefined,
    };

    if (dto.type === 'STUDENT_INCOME' && dto.studentId) {
      const student = await this.prisma.student.findUnique({
        where: { id: dto.studentId },
      });
      if (!student) {
        throw new NotFoundException('Talaba topilmadi');
      }
      updateData.studentId = dto.studentId;
    }

    return this.prisma.payment.update({
      where: { id },
      data: updateData,
      include: {
        student: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            phone: true,
          },
        },
      },
    });
  }

  // ── CONFIRM ──
  async confirm(id: string) {
    const payment = await this.prisma.payment.findUnique({
      where: { id },
    });

    if (!payment) {
      throw new NotFoundException('To\'lov topilmadi');
    }

    if (payment.status !== 'PENDING') {
      throw new BadRequestException('Faqat kutilayotgan to\'lovlarni tasdiqlash mumkin');
    }

    return this.prisma.payment.update({
      where: { id },
      data: {
        status: 'CONFIRMED',
        confirmedAt: new Date(),
      },
      include: {
        student: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            phone: true,
          },
        },
      },
    });
  }

  // ── REJECT ──
  async reject(id: string) {
    const payment = await this.prisma.payment.findUnique({ where: { id } });

    if (!payment) {
      throw new NotFoundException('To\'lov topilmadi');
    }

    if (payment.status !== 'PENDING') {
      throw new BadRequestException('Faqat kutilayotgan to\'lovlarni rad etish mumkin');
    }

    return this.prisma.payment.update({
      where: { id },
      data: {
        status: 'REJECTED',
      },
      include: {
        student: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            phone: true,
          },
        },
      },
    });
  }

  // ── REFUND ──
  async refund(id: string) {
    const payment = await this.prisma.payment.findUnique({
      where: { id },
    });

    if (!payment) {
      throw new NotFoundException('To\'lov topilmadi');
    }

    if (payment.status !== 'CONFIRMED') {
      throw new BadRequestException('Faqat tasdiqlangan to\'lovlarni qaytarish mumkin');
    }

    if (payment.type === 'STUDENT_INCOME' && payment.studentId) {
      await this.prisma.student.update({
        where: { id: payment.studentId },
        data: {
          isFrozen: true,
          frozenAt: new Date(),
        },
      });
    }

    return this.prisma.payment.update({
      where: { id },
      data: {
        status: 'REFUNDED',
      },
      include: {
        student: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            phone: true,
          },
        },
      },
    });
  }

  // ── REMOVE ──
  async remove(id: string) {
    const payment = await this.prisma.payment.findUnique({ where: { id } });

    if (!payment) {
      throw new NotFoundException('To\'lov topilmadi');
    }

    if (payment.status !== 'PENDING') {
      throw new BadRequestException('Faqat kutilayotgan to\'lovlarni o\'chirish mumkin');
    }

    return this.prisma.payment.delete({ where: { id } });
  }

  // ── GET STATS ──
  async getStats() {
    const confirmed = await this.prisma.payment.findMany({
      where: { status: 'CONFIRMED' },
      select: { amount: true, paymentDate: true, type: true },
    });

    const totalIncome = confirmed.reduce((s, p) => s + Number(p.amount), 0);

    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const dayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    const monthlyIncome = confirmed
      .filter(p => new Date(p.paymentDate) >= monthStart)
      .reduce((s, p) => s + Number(p.amount), 0);

    const dailyIncome = confirmed
      .filter(p => new Date(p.paymentDate) >= dayStart)
      .reduce((s, p) => s + Number(p.amount), 0);

    const totalExpense = confirmed
      .filter(p => p.type === 'TEACHER_EXPENSE' || p.type === 'OTHER_EXPENSE')
      .reduce((s, p) => s + Number(p.amount), 0);

    const netBalance = totalIncome - totalExpense;

    return {
      totalIncome,
      totalExpense,
      netBalance,
      monthlyIncome,
      dailyIncome,
      confirmedCount: confirmed.length,
    };
  }

  // ── GET DEBTORS ──
  async getDebtors() {
    const students = await this.prisma.student.findMany({
      where: { isActive: true },
      include: {
        group: {
          include: { course: true },
        },
        payments: {
          where: { status: 'CONFIRMED' },
        },
      },
    });

    return students
      .map(s => {
        const coursePrice = s.group?.course?.price ?? 0;
        const totalPaid = s.payments.reduce((sum, p) => sum + Number(p.amount), 0);
        const debt = Math.max(0, Number(coursePrice) - totalPaid);

        return {
          id: s.id,
          firstName: s.firstName,
          lastName: s.lastName,
          phone: s.phone,
          group: s.group?.name ?? 'Guruhga biriktirilmagan',
          course: s.group?.course?.name ?? 'Kurs tanlanmagan',
          coursePrice: Number(coursePrice),
          totalPaid,
          debt,
          paymentCount: s.payments.length,
        };
      })
      .filter(s => s.debt > 0)
      .sort((a, b) => b.debt - a.debt);
  }
}