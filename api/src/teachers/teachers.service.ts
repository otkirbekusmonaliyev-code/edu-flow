import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class TeachersService {
  constructor(private prisma: PrismaService) {}

  async create(dto: any) {
    return this.prisma.teacher.create({
      data: dto,
    });
  }

  async findAll(query: any) {
    const { page = 1, limit = 10, search } = query;

    return this.prisma.teacher.findMany({
      where: {
        isActive: true,
        ...(search && {
          OR: [
            { firstName: { contains: search, mode: 'insensitive' } },
            { lastName: { contains: search, mode: 'insensitive' } },
            { phone: { contains: search } },
            { speciality: { contains: search, mode: 'insensitive' } },
          ],
        }),
      },
      skip: (page - 1) * limit,
      take: Number(limit),
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    return this.prisma.teacher.findUnique({
      where: { id },
      include: {
        groups: true, // relation ready
      },
    });
  }

  async update(id: string, dto: any) {
    return this.prisma.teacher.update({
      where: { id },
      data: dto,
    });
  }

  async remove(id: string) {
    // soft delete
    return this.prisma.teacher.update({
      where: { id },
      data: {
        isActive: false,
        deletedAt: new Date(),
      },
    });
  }
}