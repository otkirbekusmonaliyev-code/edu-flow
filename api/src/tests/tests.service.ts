import { Injectable, ForbiddenException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

type CreateTestInput = {
  courseId: string;
  groupId: string;
  scheduledAt?: string | Date;

  questionCount: number;
  optionCountPerQuestion: number;

  // Teacher supplies question/option text.
  // NOTE: Each question must have exactly 1 correct option.
  questions: Array<{
    text: string;
    options: Array<{ text: string; isCorrect: boolean }>;
  }>;
};

type SubmitAttemptInput = {
  attemptId: string;
  answers: Array<{
    questionId: string;
    optionId: string;
  }>;
};

@Injectable()
export class TestsService {
  constructor(private readonly prisma: PrismaService) { }

  private ensureRoleOwnership(params: {
    role: string;
    userId: string;
    teacherIdOwner: string;
  }) {
    const { role, userId, teacherIdOwner } = params;

    // SUPER_ADMIN/ADMIN/ACCOUNTANT can manage all.
    if (role === 'SUPER_ADMIN' || role === 'ADMIN' || role === 'ACCOUNTANT') return;

    if (role === 'TEACHER') {
      // Teacher can manage only own tests.
      if (userId !== teacherIdOwner) {
        throw new ForbiddenException('This test belongs to another teacher');
      }
      return;
    }

    throw new ForbiddenException('Not allowed');
  }

  async listTests(role: string, userId: string) {
    // Teacher: only own tests.
    if (role === 'TEACHER') {
      return this.prisma.test.findMany({
        where: {
          teacherId: userId,
        },
        orderBy: { scheduledAt: 'desc' },
        include: {
          questions: false,
        },
      });
    }

    // Others: all.
    return this.prisma.test.findMany({
      orderBy: { scheduledAt: 'desc' },
    });
  }

  async getTest(id: string) {
    const test = await this.prisma.test.findUnique({
      where: { id },
      include: {
        questions: {
          orderBy: { createdAt: 'asc' },
          include: {
            options: {
              orderBy: { createdAt: 'asc' },
            },
          },
        },
      },
    });

    if (!test) throw new NotFoundException('Test not found');
    return test;
  }

  async createTest(input: CreateTestInput, role: string, userId: string) {
    if (role !== 'TEACHER' && role !== 'SUPER_ADMIN' && role !== 'ADMIN' && role !== 'ACCOUNTANT') {
      throw new ForbiddenException('Only teacher can create tests');
    }

    // Validate counts and correctness.
    if (input.questionCount > 100) {
      throw new ForbiddenException('Max questionCount is 100');
    }

    if (input.optionCountPerQuestion > 6) {
      throw new ForbiddenException('Max optionCountPerQuestion is 6');
    }

    if (input.questions.length !== input.questionCount) {
      throw new ForbiddenException('questions.length must equal questionCount');
    }

    for (const q of input.questions) {
      if (q.options.length !== input.optionCountPerQuestion) {
        throw new ForbiddenException('Each question must have optionCountPerQuestion options');
      }

      const correctCount = q.options.filter((o) => o.isCorrect).length;
      if (correctCount !== 1) {
        throw new ForbiddenException('Each question must have exactly 1 correct option');
      }
    }

    // Teacher is owner.
    const teacherIdOwner = userId;

    const scheduledAt = input.scheduledAt ? new Date(input.scheduledAt) : new Date();

    return this.prisma.test.create({
      data: {
        courseId: input.courseId,
        groupId: input.groupId,
        teacherId: teacherIdOwner,
        scheduledAt,
        questions: {
          create: input.questions.map((q) => ({
            text: q.text,
            options: {
              create: q.options.map((o) => ({
                text: o.text,
                isCorrect: o.isCorrect,
              })),
            },
          })),
        },
      },
      include: {
        questions: {
          include: { options: true },
        },
      },
    });
  }

  async updateTest(id: string, input: CreateTestInput, role: string, userId: string) {
    const existing = await this.prisma.test.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Test not found');

    this.ensureRoleOwnership({
      role,
      userId,
      teacherIdOwner: existing.teacherId,
    });

    // Simplest implementation: delete questions & recreate.
    await this.prisma.test.delete({ where: { id } });

    // Recreate with same id is not trivial; for now create new.
    // (If you want same-id update later we’ll add transactional approach.)
    return this.createTest(input, role, userId);
  }

  async deleteTest(id: string, role: string, userId: string) {
    const existing = await this.prisma.test.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Test not found');

    this.ensureRoleOwnership({
      role,
      userId,
      teacherIdOwner: existing.teacherId,
    });

    await this.prisma.test.delete({ where: { id } });
    return { ok: true };
  }

  // Start => create Attempt.
  async startAttempt(testId: string, role: string, studentId: string) {
    // Students can start attempts; teachers/admins can also start for demo.
    const test = await this.prisma.test.findUnique({ where: { id: testId } });
    if (!test) throw new NotFoundException('Test not found');

    // Uniqueness: (testId, studentId) => Attempt is unique.
    const attempt = await this.prisma.attempt.upsert({
      where: {
        testId_studentId: {
          testId,
          studentId,
        },
      },
      create: {
        testId,
        studentId,
      },
      update: {
        finishedAt: null,
        startedAt: new Date(),
        score: 0,
      },
      include: {
        test: true,
      },
    });

    return attempt;
  }

  async getAttemptQuestions(attemptId: string) {
    const attempt = await this.prisma.attempt.findUnique({
      where: { id: attemptId },
      include: {
        test: {
          include: {
            questions: {
              orderBy: { createdAt: 'asc' },
              include: { options: { orderBy: { createdAt: 'asc' } } },
            },
          },
        },
      },
    });

    if (!attempt) throw new NotFoundException('Attempt not found');

    return {
      attemptId: attempt.id,
      testId: attempt.testId,
      startedAt: attempt.startedAt,
      finishedAt: attempt.finishedAt,
      questions: attempt.test.questions,
    };
  }

  // Submit => create/update answers + score.
  async submitAttempt(input: SubmitAttemptInput, role: string, userId: string) {
    const attempt = await this.prisma.attempt.findUnique({
      where: { id: input.attemptId },
      include: {
        test: {
          include: {
            questions: {
              include: {
                options: true,
              },
            },
          },
        },
      },
    });

    if (!attempt) throw new NotFoundException('Attempt not found');

    // Students can submit only their own attempt.
    if (role === 'STUDENT' && attempt.studentId !== userId) {
      throw new ForbiddenException('Cannot submit others attempt');
    }

    // Mark finishedAt and calculate score.
    // Score: 1 point per correct question.
    const questionById = new Map(
      attempt.test.questions.map((q) => [q.id, q]),
    );

    const correctOptionIds = new Set<string>();
    for (const q of attempt.test.questions) {
      for (const o of q.options) {
        if (o.isCorrect) correctOptionIds.add(o.id);
      }
    }

    let correctCount = 0;

    // Transaction: remove old answers and create new.
    return this.prisma.$transaction(async (tx) => {
      await tx.answer.deleteMany({ where: { attemptId: input.attemptId } });

      for (const a of input.answers) {
        const q = questionById.get(a.questionId);
        if (!q) continue;

        if (correctOptionIds.has(a.optionId)) {
          correctCount += 1;
        }

        await tx.answer.create({
          data: {
            attemptId: input.attemptId,
            questionId: a.questionId,
            optionId: a.optionId,
          },
        });
      }

      const score = correctCount;

      await tx.attempt.update({
        where: { id: input.attemptId },
        data: {
          finishedAt: new Date(),
          score,
        },
      });

      return {
        attemptId: input.attemptId,
        score,
      };
    });
  }
}


