// api/src/courses/courses.service.ts
import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class CoursesService {
  constructor(private prisma: PrismaService) {}

  async findAll(query: any) {
    const page = Number(query.page) || 1;
    const limit = Number(query.limit) || 20;
    const skip = (page - 1) * limit;
    const search = query.search as string | undefined;

    const where: any = {
      isActive: true,
      ...(search && {
        OR: [
          { name: { contains: search, mode: 'insensitive' } },
          { description: { contains: search, mode: 'insensitive' } },
        ],
      }),
    };

    const [data, total] = await Promise.all([
      this.prisma.course.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.course.count({ where }),
    ]);

    return { data, total, page, limit, lastPage: Math.ceil(total / limit) };
  }

  async findOne(id: string) {
    const course = await this.prisma.course.findUnique({
      where: { id },
      include: {
        groups: {
          where: { isActive: true },
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    if (!course) {
      throw new NotFoundException('Kurs topilmadi');
    }

    return course;
  }

  async create(dto: any) {
    return this.prisma.course.create({
      data: {
        name: dto.name,
        description: dto.description || null,
        price: dto.price || 0,
        duration: dto.duration || 1,
        isActive: true,
      },
    });
  }

  async update(id: string, dto: any) {
    const course = await this.prisma.course.findUnique({
      where: { id },
    });

    if (!course) {
      throw new NotFoundException('Kurs topilmadi');
    }

    return this.prisma.course.update({
      where: { id },
      data: {
        name: dto.name || undefined,
        description: dto.description || undefined,
        price: dto.price || undefined,
        duration: dto.duration || undefined,
      },
    });
  }

  async remove(id: string) {
    const course = await this.prisma.course.findUnique({
      where: { id },
    });

    if (!course) {
      throw new NotFoundException('Kurs topilmadi');
    }

    return this.prisma.course.update({
      where: { id },
      data: { isActive: false },
    });
  }
}