import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';

import { PrismaService } from '../prisma/prisma.service';
import { QueryStudentsDto } from './dto/query-students.dto';
import { UpdateStudentDto } from './dto/update-student.dto';

@Injectable()
export class StudentsService {
    constructor(private prisma: PrismaService) { }

    async findAll(query: QueryStudentsDto) {
        const page = query.page || 1;
        const limit = query.limit || 10;
        const skip = (page - 1) * limit;

        const search = query.search;

        const where: Prisma.StudentWhereInput = search
            ? {
                OR: [
                    {
                        firstName: {
                            contains: search,
                            mode: Prisma.QueryMode.insensitive,
                        },
                    },

                    {
                        lastName: {
                            contains: search,
                            mode: Prisma.QueryMode.insensitive,
                        },
                    },

                    {
                        phone: {
                            contains: search,
                        },
                    },
                ],
            }
            : {};

        const [data, total] = await Promise.all([
            this.prisma.student.findMany({
                where,
                skip,
                take: limit,
                orderBy: {
                    createdAt: 'desc',
                },
            }),

            this.prisma.student.count({ where }),
        ]);

        return {
            data,
            total,
            page,
            lastPage: Math.ceil(total / limit),
        };
    }

    async update(id: string, dto: UpdateStudentDto) {
        return this.prisma.student.update({
            where: { id },
            data: {
                ...dto,
            },
        });
    }

    async remove(id: string) {
        // SOFT DELETE (tavsiya)
        return this.prisma.student.update({
            where: { id },
            data: {
                isActive: false,
                deletedAt: new Date(),
            },
        });
    }
}