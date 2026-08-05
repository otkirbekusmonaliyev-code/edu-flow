// api/src/teachers/teachers.service.ts
import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcrypt';

@Injectable()
export class TeachersService {
  constructor(private prisma: PrismaService) { }

  async findAll(query: any) {
    const page = Number(query.page) || 1;
    const limit = Number(query.limit) || 20;
    const skip = (page - 1) * limit;
    const search = query.search as string | undefined;

    const where: any = {
      isActive: true,
      ...(search && {
        OR: [
          { firstName: { contains: search, mode: 'insensitive' } },
          { lastName: { contains: search, mode: 'insensitive' } },
          { phone: { contains: search, mode: 'insensitive' } },
        ],
      }),
    };

    const [data, total] = await Promise.all([
      this.prisma.teacher.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          user: {
            select: {
              id: true,
              email: true,
              role: true,
              isActive: true,
            },
          },
        },
      }),
      this.prisma.teacher.count({ where }),
    ]);

    return { data, total, page, limit, lastPage: Math.ceil(total / limit) };
  }

  async findOne(id: string) {
    const teacher = await this.prisma.teacher.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            role: true,
            isActive: true,
          },
        },
      },
    });

    if (!teacher) {
      throw new NotFoundException("O'qituvchi topilmadi");
    }

    return teacher;
  }

  async create(dto: any) {
    // Telefon raqam mavjudligini tekshirish
    const existingTeacher = await this.prisma.teacher.findFirst({
      where: { phone: dto.phone },
    });

    if (existingTeacher) {
      throw new ConflictException('Bu telefon raqam allaqachon ro\'yxatdan o\'tgan');
    }

    const existingUser = await this.prisma.user.findUnique({
      where: { phone: dto.phone },
    });

    if (existingUser) {
      throw new ConflictException('Bu telefon raqam allaqachon ro\'yxatdan o\'tgan');
    }

    const hashedPassword = await bcrypt.hash(dto.password, 10);

    const user = await this.prisma.user.create({
      data: {
        firstName: dto.firstName,
        lastName: dto.lastName,
        phone: dto.phone,
        email: dto.email || `${Date.now()}@edu.uz`,
        password: hashedPassword,
        role: 'TEACHER',
        isActive: true,
      },
    });

    const teacher = await this.prisma.teacher.create({
      data: {
        firstName: dto.firstName,
        lastName: dto.lastName,
        phone: dto.phone,
        specialization: dto.specialization || '', // ✅ default qiymat
        monthlySalary: dto.monthlySalary || 0,
        userId: user.id,
        isActive: true,
      },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            role: true,
            isActive: true,
          },
        },
      },
    });

    return teacher;
  }

  async update(id: string, dto: any) {
    const teacher = await this.prisma.teacher.findUnique({
      where: { id },
    });

    if (!teacher) {
      throw new NotFoundException("O'qituvchi topilmadi");
    }

    if (dto.phone && dto.phone !== teacher.phone) {
      const existing = await this.prisma.teacher.findFirst({
        where: { phone: dto.phone },
      });
      if (existing) {
        throw new ConflictException('Bu telefon raqam boshqa o\'qituvchiga tegishli');
      }
    }

    if (dto.firstName || dto.lastName || dto.phone) {
      await this.prisma.user.update({
        where: { id: teacher.userId },
        data: {
          firstName: dto.firstName || undefined,
          lastName: dto.lastName || undefined,
          phone: dto.phone || undefined,
        },
      });
    }

    return this.prisma.teacher.update({
      where: { id },
      data: {
        firstName: dto.firstName || undefined,
        lastName: dto.lastName || undefined,
        phone: dto.phone || undefined,
        specialization: dto.specialization || undefined,
        monthlySalary: dto.monthlySalary || undefined,
      },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            role: true,
            isActive: true,
          },
        },
      },
    });
  }

  async remove(id: string) {
    const teacher = await this.prisma.teacher.findUnique({
      where: { id },
    });

    if (!teacher) {
      throw new NotFoundException("O'qituvchi topilmadi");
    }

    await this.prisma.user.update({
      where: { id: teacher.userId },
      data: { isActive: false },
    });

    return this.prisma.teacher.update({
      where: { id },
      data: { isActive: false },
    });
  }

  async getStats() {
    const total = await this.prisma.teacher.count({
      where: { isActive: true },
    });

    const teachers = await this.prisma.teacher.findMany({
      where: { isActive: true },
      select: {
        monthlySalary: true,
      },
    });

    const totalSalary = teachers.reduce((s, t) => s + (t.monthlySalary || 0), 0);
    const avgSalary = total > 0 ? Math.round(totalSalary / total) : 0;

    return {
      total,
      totalSalary,
      avgSalary,
    };
  }
}