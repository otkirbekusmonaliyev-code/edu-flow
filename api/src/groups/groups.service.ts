import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class GroupsService {
  constructor(private prisma: PrismaService) { }

  async create(dto: any) {
    const course = await this.prisma.course.findUnique({
      where: { id: dto.courseId },
    });

    if (!course) throw new BadRequestException('Course not found');

    const teacher = await this.prisma.teacher.findUnique({
      where: { id: dto.teacherId },
    });

    if (!teacher) throw new BadRequestException('Teacher not found');

    return this.prisma.group.create({
      data: dto,
      include: {
        course: true,
        teacher: true,
      },
    });
  }

  async findAll(query: any) {
    const { page = 1, limit = 10, search } = query;

    return this.prisma.group.findMany({
      where: {
        ...(search && {
          name: { contains: search, mode: 'insensitive' },
        }),
      },
      skip: (page - 1) * limit,
      take: Number(limit),
      orderBy: { createdAt: 'desc' },
      include: {
        course: true,
        teacher: true,
        students: true,
      },
    });
  }

  async findOne(id: string) {
    return this.prisma.group.findUnique({
      where: { id },
      include: {
        course: true,
        teacher: true,
        students: true,
      },
    });
  }

  async update(id: string, dto: any) {
    return this.prisma.group.update({
      where: { id },
      data: dto,
    });
  }

  async remove(id: string) {
    return this.prisma.group.delete({
      where: { id },
    });
  }

  // 👇 STUDENT ADD LOGIC (CORE LMS FEATURE)
  async addStudent(
    groupId: string,
    studentId: string,
  ) {
    return this.prisma.student.update({
      where: {
        id: studentId,
      },

      data: {
        groupId,
      },
    });
  }

  async removeStudent(
    groupId: string,
    studentId: string,
  ) {
    return this.prisma.student.update({
      where: {
        id: studentId,
      },

      data: {
        groupId: null,
      },
    });
  }
}