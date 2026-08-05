// api/src/students/students.service.ts
import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { CreateStudentDto } from './dto/create-student.dto';
import { QueryStudentsDto } from './dto/query-students.dto';
import { UpdateStudentDto } from './dto/update-student.dto';

@Injectable()
export class StudentsService {
  constructor(private prisma: PrismaService) {}

  async findAll(query: QueryStudentsDto) {
    const page = Number(query.page) || 1;
    const limit = Number(query.limit) || 10;
    const skip = (page - 1) * limit;
    const search = query.search;

    const where: Prisma.StudentWhereInput = {
      isActive: true,
      ...(search
        ? {
            OR: [
              { firstName: { contains: search, mode: Prisma.QueryMode.insensitive } },
              { lastName: { contains: search, mode: Prisma.QueryMode.insensitive } },
              { phone: { contains: search } },
            ],
          }
        : {}),
    };

    const [data, total] = await Promise.all([
      this.prisma.student.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: { group: true },
      }),
      this.prisma.student.count({ where }),
    ]);

    return { data, total, page, lastPage: Math.ceil(total / limit) };
  }

  async create(dto: CreateStudentDto) {
    const existingUser = await this.prisma.user.findUnique({
      where: { phone: dto.phone },
    });

    if (existingUser) {
      throw new BadRequestException("Bu telefon raqam allaqachon ro'yxatdan o'tgan");
    }

    const hashedPassword = await bcrypt.hash(dto.password, 10);

    await this.prisma.user.create({
      data: {
        phone: dto.phone,
        email: `${dto.phone.replace(/\D/g, '')}@eduflow.local`,
        password: hashedPassword,
        firstName: dto.firstName,
        lastName: dto.lastName,
        role: 'STUDENT',
      },
    });

    return this.prisma.student.create({
      data: {
        firstName: dto.firstName,
        lastName: dto.lastName,
        phone: dto.phone,
        parentPhone: dto.parentPhone || '',
        birthDate: dto.birthDate ? new Date(dto.birthDate) : new Date(),
        groupId: dto.groupId,
        note: dto.note || null,
        isActive: true,
        isFrozen: false,
        startDate: dto.startDate ? new Date(dto.startDate) : new Date(),
        endDate: dto.endDate ? new Date(dto.endDate) : null,
      },
      include: { group: true },
    });
  }

  async update(id: string, dto: UpdateStudentDto) {
    const data: Prisma.StudentUpdateInput = {};

    if (dto.firstName !== undefined) data.firstName = dto.firstName;
    if (dto.lastName !== undefined) data.lastName = dto.lastName;
    if (dto.phone !== undefined) data.phone = dto.phone;
    if (dto.parentPhone !== undefined) data.parentPhone = dto.parentPhone;
    if (dto.birthDate !== undefined) data.birthDate = new Date(dto.birthDate);
    if (dto.groupId !== undefined) data.group = { connect: { id: dto.groupId } };
    if (dto.note !== undefined) data.note = dto.note;
    // ✅ null emas, undefined ishlatiladi
    if (dto.startDate !== undefined) {
      data.startDate = dto.startDate ? new Date(dto.startDate) : undefined;
    }
    if (dto.endDate !== undefined) {
      data.endDate = dto.endDate ? new Date(dto.endDate) : undefined;
    }

    return this.prisma.student.update({
      where: { id },
      data,
      include: { group: true },
    });
  }

  async remove(id: string) {
    return this.prisma.student.update({
      where: { id },
      data: {
        isActive: false,
        deletedAt: new Date(),
      },
    });
  }

  async findOne(id: string) {
    const student = await this.prisma.student.findUnique({
      where: { id },
      include: { group: { include: { course: true } } },
    });
    if (!student) throw new NotFoundException('Talaba topilmadi');
    return student;
  }

  async freezeStudent(studentId: string) {
    const student = await this.prisma.student.findUnique({
      where: { id: studentId },
    });

    if (!student) throw new NotFoundException('Talaba topilmadi');
    if (student.isFrozen) throw new BadRequestException('Talaba allaqachon muzlatilgan');

    return this.prisma.student.update({
      where: { id: studentId },
      data: {
        isFrozen: true,
        frozenAt: new Date(),
        isActive: false,
      },
    });
  }

  async unfreezeStudent(studentId: string) {
    const student = await this.prisma.student.findUnique({
      where: { id: studentId },
    });

    if (!student) throw new NotFoundException('Talaba topilmadi');
    if (!student.isFrozen) throw new BadRequestException('Talaba muzlatilmagan');

    return this.prisma.student.update({
      where: { id: studentId },
      data: {
        isFrozen: false,
        frozenAt: null,
        isActive: true,
      },
    });
  }

  async getExpiringStudents(daysLeft: number = 1) {
    const now = new Date();
    const targetDate = new Date(now);
    targetDate.setDate(targetDate.getDate() + daysLeft);

    return this.prisma.student.findMany({
      where: {
        isActive: true,
        isFrozen: false,
        endDate: {
          gte: now,
          lte: targetDate,
        },
      },
      include: {
        group: { include: { course: true } },
      },
    });
  }
}