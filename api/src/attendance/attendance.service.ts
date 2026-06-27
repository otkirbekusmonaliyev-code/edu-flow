import {
  BadRequestException,
  Injectable,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AttendanceService {
  constructor(private prisma: PrismaService) {}

  async create(dto: any) {
    const lesson = await this.prisma.lesson.findUnique({
      where: {
        id: dto.lessonId,
      },
    });

    if (!lesson)
      throw new BadRequestException('Lesson not found');

    const student = await this.prisma.student.findUnique({
      where: {
        id: dto.studentId,
      },
    });

    if (!student)
      throw new BadRequestException('Student not found');

    return this.prisma.attendance.create({
      data: dto,
      include: {
        lesson: true,
        student: true,
      },
    });
  }

  async findAll(query: any) {
    const { page = 1, limit = 10 } = query;

    return this.prisma.attendance.findMany({
      skip: (page - 1) * limit,
      take: Number(limit),
      orderBy: {
        createdAt: 'desc',
      },
      include: {
        lesson: true,
        student: true,
      },
    });
  }

  async findOne(id: string) {
    return this.prisma.attendance.findUnique({
      where: { id },
      include: {
        lesson: true,
        student: true,
      },
    });
  }

  async update(id: string, dto: any) {
    return this.prisma.attendance.update({
      where: { id },
      data: dto,
    });
  }

  async remove(id: string) {
    return this.prisma.attendance.delete({
      where: { id },
    });
  }
}