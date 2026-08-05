// api/src/groups/groups.service.ts
import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateGroupDto } from './dto/create-group.dto';
import { UpdateGroupDto } from './dto/update-group.dto';
import { QueryGroupsDto } from './dto/query-groups.dto';

@Injectable()
export class GroupsService {
  constructor(private prisma: PrismaService) {}

  async findAll(query: QueryGroupsDto) {
    try {
      const page = Number(query.page) || 1;
      const limit = Number(query.limit) || 10;
      const skip = (page - 1) * limit;
      const search = query.search;

      const where: Prisma.GroupWhereInput = {
        isActive: true,
      };

      if (search) {
        where.OR = [
          { name: { contains: search, mode: Prisma.QueryMode.insensitive } },
        ];
        // ✅ branch olib tashlandi
      }

      const [data, total] = await Promise.all([
        this.prisma.group.findMany({
          where,
          skip,
          take: limit,
          orderBy: { createdAt: 'desc' },
          include: {
            course: {
              select: {
                id: true,
                name: true,
                price: true,
              },
            },
            teacher: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                phone: true,
              },
            },
            students: {
              where: { isActive: true },
              select: {
                id: true,
                firstName: true,
                lastName: true,
                phone: true,
              },
            },
          },
        }),
        this.prisma.group.count({ where }),
      ]);

      return { data, total, page, lastPage: Math.ceil(total / limit) };
    } catch (error) {
      console.error('❌ Groups findAll error:', error);
      throw error;
    }
  }

  async create(dto: CreateGroupDto) {
    try {
      const course = await this.prisma.course.findUnique({
        where: { id: dto.courseId },
      });
      if (!course) throw new BadRequestException('Kurs topilmadi');

      const teacher = await this.prisma.teacher.findUnique({
        where: { id: dto.teacherId },
      });
      if (!teacher) throw new BadRequestException("O'qituvchi topilmadi");

      // ✅ branch olib tashlandi
      return this.prisma.group.create({
        data: {
          name: dto.name,
          courseId: dto.courseId,
          teacherId: dto.teacherId,
          startDate: new Date(dto.startDate),
          endDate: dto.endDate ? new Date(dto.endDate) : null,
          maxStudents: dto.maxStudents || 20,
          isActive: true,
        },
        include: {
          course: {
            select: {
              id: true,
              name: true,
              price: true,
            },
          },
          teacher: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              phone: true,
            },
          },
        },
      });
    } catch (error) {
      console.error('❌ Groups create error:', error);
      throw error;
    }
  }

  async findOne(id: string) {
    try {
      const group = await this.prisma.group.findUnique({
        where: { id },
        include: {
          course: {
            select: {
              id: true,
              name: true,
              price: true,
            },
          },
          teacher: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              phone: true,
            },
          },
          students: {
            where: { isActive: true },
            select: {
              id: true,
              firstName: true,
              lastName: true,
              phone: true,
            },
          },
        },
      });
      if (!group) throw new NotFoundException('Guruh topilmadi');
      return group;
    } catch (error) {
      console.error('❌ Groups findOne error:', error);
      throw error;
    }
  }

  async update(id: string, dto: UpdateGroupDto) {
    try {
      const group = await this.prisma.group.findUnique({ where: { id } });
      if (!group) throw new NotFoundException('Guruh topilmadi');

      const data: Prisma.GroupUpdateInput = {};

      if (dto.name !== undefined) data.name = dto.name;
      if (dto.courseId !== undefined) {
        const course = await this.prisma.course.findUnique({
          where: { id: dto.courseId },
        });
        if (!course) throw new BadRequestException('Kurs topilmadi');
        data.course = { connect: { id: dto.courseId } };
      }
      if (dto.teacherId !== undefined) {
        const teacher = await this.prisma.teacher.findUnique({
          where: { id: dto.teacherId },
        });
        if (!teacher) throw new BadRequestException("O'qituvchi topilmadi");
        data.teacher = { connect: { id: dto.teacherId } };
      }
      if (dto.startDate !== undefined) data.startDate = new Date(dto.startDate);
      if (dto.endDate !== undefined) data.endDate = dto.endDate ? new Date(dto.endDate) : null;
      if (dto.maxStudents !== undefined) data.maxStudents = dto.maxStudents;
      // ✅ branch olib tashlandi

      return this.prisma.group.update({
        where: { id },
        data,
        include: {
          course: {
            select: {
              id: true,
              name: true,
              price: true,
            },
          },
          teacher: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              phone: true,
            },
          },
          students: {
            where: { isActive: true },
            select: {
              id: true,
              firstName: true,
              lastName: true,
              phone: true,
            },
          },
        },
      });
    } catch (error) {
      console.error('❌ Groups update error:', error);
      throw error;
    }
  }

  async remove(id: string) {
    try {
      const group = await this.prisma.group.findUnique({ where: { id } });
      if (!group) throw new NotFoundException('Guruh topilmadi');

      return this.prisma.group.update({
        where: { id },
        data: {
          isActive: false,
        },
      });
    } catch (error) {
      console.error('❌ Groups remove error:', error);
      throw error;
    }
  }

  async addStudent(groupId: string, studentId: string) {
    try {
      const group = await this.prisma.group.findUnique({
        where: { id: groupId },
        include: { students: true },
      });
      if (!group) throw new NotFoundException('Guruh topilmadi');

      const student = await this.prisma.student.findUnique({
        where: { id: studentId },
      });
      if (!student) throw new NotFoundException('Talaba topilmadi');

      if (group.students.length >= group.maxStudents) {
        throw new BadRequestException('Guruh to\'lgan');
      }

      return this.prisma.student.update({
        where: { id: studentId },
        data: { groupId: groupId },
        include: { group: true },
      });
    } catch (error) {
      console.error('❌ Groups addStudent error:', error);
      throw error;
    }
  }

  async removeStudent(groupId: string, studentId: string) {
    try {
      const student = await this.prisma.student.findUnique({
        where: { id: studentId },
      });
      if (!student) throw new NotFoundException('Talaba topilmadi');

      if (student.groupId !== groupId) {
        throw new BadRequestException('Talaba bu guruhda emas');
      }

      return this.prisma.student.update({
        where: { id: studentId },
        data: { groupId: null },
        include: { group: true },
      });
    } catch (error) {
      console.error('❌ Groups removeStudent error:', error);
      throw error;
    }
  }
}