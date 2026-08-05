// api/src/tests/tests.service.ts
import { Injectable, ForbiddenException, NotFoundException, BadRequestException, InternalServerErrorException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class TestsService {
  constructor(private readonly prisma: PrismaService) {}

  // ✅ listTests - tuzatilgan
  async listTests(role: string, userId: string, query: any) {
    try {
      const page = Number(query.page) || 1;
      const limit = Number(query.limit) || 20;
      const skip = (page - 1) * limit;
      const search = query.search as string | undefined;

      const where: any = {};

      if (search) {
        where.OR = [
          { title: { contains: search, mode: 'insensitive' } },
          { description: { contains: search, mode: 'insensitive' } },
        ];
      }

      if (role === 'TEACHER') {
        const teacher = await this.prisma.teacher.findUnique({
          where: { userId: userId },
        });
        if (teacher) {
          where.teacherId = teacher.id;
        } else {
          where.id = 'none';
        }
      }

      const tests = await this.prisma.test.findMany({
        where,
        skip,
        take: limit,
        orderBy: { scheduledAt: 'desc' },
        include: {
          course: { select: { id: true, name: true } },
          group: { select: { id: true, name: true } },
        },
      });

      const total = await this.prisma.test.count({ where });

      const result = await Promise.all(
        tests.map(async (test) => {
          const questionCount = await this.prisma.question.count({
            where: { testId: test.id },
          });
          const attemptCount = await this.prisma.attempt.count({
            where: { testId: test.id },
          });

          return {
            ...test,
            _count: {
              questions: questionCount,
              attempts: attemptCount,
            },
          };
        })
      );

      return { data: result, total, page, limit, lastPage: Math.ceil(total / limit) };
    } catch (error) {
      console.error('❌ listTests error:', error);
      throw new InternalServerErrorException('Testlarni yuklashda xatolik');
    }
  }

  // ✅ getStats - qo'shildi
  async getStats() {
    try {
      const total = await this.prisma.test.count();
      
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const upcoming = await this.prisma.test.count({
        where: {
          scheduledAt: { gte: today },
        },
      });

      const past = await this.prisma.test.count({
        where: {
          scheduledAt: { lt: today },
        },
      });

      return { total, upcoming, past };
    } catch (error) {
      console.error('❌ getStats error:', error);
      throw new InternalServerErrorException('Statistikani yuklashda xatolik');
    }
  }

  // getTest - tuzatilgan
  async getTest(id: string) {
    const test = await this.prisma.test.findUnique({
      where: { id },
      include: {
        course: { select: { id: true, name: true } },
        group: { select: { id: true, name: true } },
        teacher: { select: { id: true, firstName: true, lastName: true } },
      },
    });

    if (!test) throw new NotFoundException('Test topilmadi');

    const questions = await this.prisma.question.findMany({
      where: { testId: test.id },
      orderBy: { createdAt: 'asc' },
      include: {
        options: {
          orderBy: { createdAt: 'asc' },
        },
      },
    });

    const attempts = await this.prisma.attempt.findMany({
      where: { testId: test.id },
      include: {
        student: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    return {
      ...test,
      questions,
      attempts,
    };
  }

  // createTest - tuzatilgan
  async createTest(input: any, role: string, userId: string) {
    try {
      if (!['TEACHER', 'SUPER_ADMIN', 'ADMIN'].includes(role)) {
        throw new ForbiddenException('Faqat o\'qituvchi va adminlar test yarata oladi');
      }

      const { courseId, groupId, title, description, scheduledAt, duration, questions } = input;

      const course = await this.prisma.course.findUnique({ where: { id: courseId } });
      if (!course) throw new BadRequestException('Kurs topilmadi');

      const group = await this.prisma.group.findUnique({ where: { id: groupId } });
      if (!group) throw new BadRequestException('Guruh topilmadi');

      let teacherId: string | null = null;

      if (role === 'TEACHER') {
        const teacher = await this.prisma.teacher.findUnique({
          where: { userId: userId },
        });
        if (teacher) teacherId = teacher.id;
      } else {
        if (group.teacherId) {
          teacherId = group.teacherId;
        } else {
          const firstTeacher = await this.prisma.teacher.findFirst({
            where: { isActive: true },
          });
          if (firstTeacher) teacherId = firstTeacher.id;
        }
      }

      if (!teacherId) {
        throw new BadRequestException('Test uchun o\'qituvchi topilmadi');
      }

      const test = await this.prisma.test.create({
        data: {
          title: title || `Test ${new Date().toLocaleDateString()}`,
          description: description || null,
          courseId,
          groupId,
          teacherId,
          scheduledAt: scheduledAt ? new Date(scheduledAt) : new Date(),
          duration: duration || 60,
          questions: {
            create: questions.map((q: any) => ({
              text: q.text,
              options: {
                create: q.options.map((o: any) => ({
                  text: o.text,
                  isCorrect: o.isCorrect || false,
                })),
              },
            })),
          },
        },
      });

      return this.getTest(test.id);
    } catch (error) {
      console.error('❌ CreateTest error:', error);
      throw error;
    }
  }

  // updateTest - tuzatilgan
  async updateTest(id: string, input: any, role: string, userId: string) {
    const existing = await this.prisma.test.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Test topilmadi');

    const { title, description, scheduledAt, duration } = input;

    const updateData: any = {};
    if (title !== undefined) updateData.title = title;
    if (description !== undefined) updateData.description = description;
    if (scheduledAt) updateData.scheduledAt = new Date(scheduledAt);
    if (duration !== undefined) updateData.duration = duration;

    await this.prisma.test.update({
      where: { id },
      data: updateData,
    });

    return this.getTest(id);
  }

  // deleteTest - tuzatilgan
  async deleteTest(id: string, role: string, userId: string) {
    const existing = await this.prisma.test.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Test topilmadi');

    await this.prisma.test.delete({ where: { id } });
    return { ok: true };
  }

  // startAttempt - tuzatilgan
  async startAttempt(testId: string, studentId: string) {
    const test = await this.prisma.test.findUnique({
      where: { id: testId },
    });
    if (!test) throw new NotFoundException('Test topilmadi');

    const student = await this.prisma.student.findUnique({
      where: { id: studentId },
    });
    if (!student) throw new NotFoundException('Talaba topilmadi');

    const existingAttempt = await this.prisma.attempt.findUnique({
      where: {
        testId_studentId: { testId, studentId },
      },
    });

    if (existingAttempt) {
      await this.prisma.answer.deleteMany({
        where: { attemptId: existingAttempt.id },
      });
      await this.prisma.attempt.delete({
        where: { id: existingAttempt.id },
      });
    }

    const attempt = await this.prisma.attempt.create({
      data: {
        testId,
        studentId,
        startedAt: new Date(),
        score: 0,
      },
    });

    return { id: attempt.id };
  }

  // getAttemptQuestions - tuzatilgan
  async getAttemptQuestions(attemptId: string) {
    const attempt = await this.prisma.attempt.findUnique({
      where: { id: attemptId },
    });

    if (!attempt) throw new NotFoundException('Attempt topilmadi');

    const questions = await this.prisma.question.findMany({
      where: { testId: attempt.testId },
      orderBy: { createdAt: 'asc' },
      include: {
        options: {
          orderBy: { createdAt: 'asc' },
        },
      },
    });

    return {
      attemptId: attempt.id,
      testId: attempt.testId,
      startedAt: attempt.startedAt,
      finishedAt: attempt.finishedAt,
      questions,
    };
  }

  // submitAttempt - tuzatilgan
  async submitAttempt(input: any, role: string, userId: string) {
    const attempt = await this.prisma.attempt.findUnique({
      where: { id: input.attemptId },
    });

    if (!attempt) throw new NotFoundException('Attempt topilmadi');

    if (role === 'STUDENT' && attempt.studentId !== userId) {
      throw new ForbiddenException('Boshqa talabaning testini topshira olmaysiz');
    }

    const questions = await this.prisma.question.findMany({
      where: { testId: attempt.testId },
      include: {
        options: true,
      },
    });

    const questionById = new Map(questions.map(q => [q.id, q]));

    const correctOptionIds = new Set<string>();
    for (const q of questions) {
      for (const o of q.options) {
        if (o.isCorrect) correctOptionIds.add(o.id);
      }
    }

    let correctCount = 0;

    await this.prisma.answer.deleteMany({
      where: { attemptId: input.attemptId },
    });

    for (const a of input.answers) {
      const q = questionById.get(a.questionId);
      if (!q) continue;

      if (correctOptionIds.has(a.optionId)) {
        correctCount += 1;
      }

      await this.prisma.answer.create({
        data: {
          attemptId: input.attemptId,
          questionId: a.questionId,
          optionId: a.optionId,
        },
      });
    }

    const totalQuestions = questions.length;
    const score = correctCount;

    await this.prisma.attempt.update({
      where: { id: input.attemptId },
      data: {
        finishedAt: new Date(),
        score,
      },
    });

    return {
      attemptId: input.attemptId,
      score,
      correctCount,
      totalQuestions,
    };
  }
}