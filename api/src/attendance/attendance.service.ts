// api/src/attendance/attendance.service.ts
import { Injectable, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AttendanceService {
  constructor(private prisma: PrismaService) {}

  // ── FIND ALL ──
  async findAll(query: any) {
    const { groupId, date, limit = 500 } = query;
    const where: any = {};
    if (groupId) where.groupId = groupId;
    if (date) {
      const start = new Date(date);
      start.setUTCHours(0, 0, 0, 0);
      const end = new Date(date);
      end.setUTCHours(23, 59, 59, 999);
      where.date = { gte: start, lte: end };
    }

    const records = await this.prisma.attendance.findMany({
      where,
      take: Number(limit),
      orderBy: { date: 'desc' },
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

    return records.map(r => ({
      id: r.id,
      studentId: r.studentId,
      groupId: r.groupId,
      date: r.date,
      status: r.status,
      note: r.note,
      student: r.student,
      createdAt: r.createdAt,
      updatedAt: r.updatedAt,
    }));
  }

  // ── FIND BY GROUP AND DATE ── ✅ QO'SHILDI
  async findByGroupAndDate(groupId: string, date: string) {
    const start = new Date(date);
    start.setUTCHours(0, 0, 0, 0);
    const end = new Date(date);
    end.setUTCHours(23, 59, 59, 999);

    // Guruhdagi barcha talabalarni olish
    const group = await this.prisma.group.findUnique({
      where: { id: groupId },
      include: {
        students: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
        course: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    if (!group) {
      throw new Error('Guruh topilmadi');
    }

    // Davomat ma'lumotlarini olish
    const records = await this.prisma.attendance.findMany({
      where: {
        groupId,
        date: { gte: start, lte: end },
      },
    });

    // Talabalar va davomatni birlashtirish
    const students = group.students.map(student => {
      const record = records.find(r => r.studentId === student.id);
      return {
        studentId: student.id,
        firstName: student.firstName,
        lastName: student.lastName,
        status: record?.status || 'PENDING',
        note: record?.note || null,
        attendanceId: record?.id || null,
      };
    });

    return {
      groupId: group.id,
      groupName: group.name,
      course: group.course,
      date: date,
      students: students,
      total: students.length,
      present: students.filter(s => s.status === 'PRESENT').length,
      absent: students.filter(s => s.status === 'ABSENT').length,
      late: students.filter(s => s.status === 'LATE').length,
    };
  }

  // ── BULK CREATE / UPDATE ──
  async bulkCreate(records: { studentId: string; groupId: string; date: string; status: string; note?: string }[]) {
    let saved = 0;
    let failed = 0;
    const results: any[] = []; // ✅ Type aniqlandi

    for (const r of records) {
      if (!r.studentId || !r.groupId) {
        failed++;
        continue;
      }

      try {
        const dateObj = new Date(r.date + 'T12:00:00.000Z');
        const status = r.status || 'PRESENT';

        const result = await this.prisma.attendance.upsert({
          where: {
            studentId_date: { studentId: r.studentId, date: dateObj },
          },
          update: {
            status: status,
            note: r.note || '',
            groupId: r.groupId,
            updatedAt: new Date(),
          },
          create: {
            studentId: r.studentId,
            groupId: r.groupId,
            date: dateObj,
            status: status,
            note: r.note || '',
          },
        });

        saved++;
        results.push(result); // ✅ Endi xatolik yo'q
      } catch (e) {
        console.error('❌ Save error:', e);
        failed++;
      }
    }

    return {
      success: true,
      saved,
      failed,
      total: records.length,
      results,
      timestamp: new Date().toISOString(),
    };
  }

  // ── GET STATS ──
  async getStats(groupId: string) {
    if (!groupId) return [];

    const records = await this.prisma.attendance.findMany({
      where: { groupId },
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

    const map = new Map<string, any>();
    for (const r of records) {
      if (!map.has(r.studentId)) {
        map.set(r.studentId, {
          studentId: r.studentId,
          name: `${r.student?.firstName || ''} ${r.student?.lastName || ''}`,
          total: 0,
          present: 0,
          absent: 0,
          late: 0,
          percent: 0,
        });
      }
      const s = map.get(r.studentId)!;
      s.total++;
      if (r.status === 'PRESENT') s.present++;
      else if (r.status === 'ABSENT') s.absent++;
      else if (r.status === 'LATE') s.late++;
    }

    return Array.from(map.values()).map(s => ({
      ...s,
      percent: s.total > 0 ? Math.round((s.present / s.total) * 100) : 0,
    })).sort((a, b) => b.percent - a.percent);
  }

  // ── TEACHER GROUPS ──
  async getTeacherGroups(teacherId: string) {
    const teacher = await this.prisma.teacher.findUnique({
      where: { userId: teacherId },
      include: {
        groups: {
          include: {
            course: {
              select: {
                id: true,
                name: true,
              },
            },
            students: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
              },
            },
          },
        },
      },
    });

    if (!teacher) {
      throw new ForbiddenException('O\'qituvchi topilmadi');
    }

    return teacher.groups.map(g => ({
      id: g.id,
      name: g.name,
      course: g.course,
      students: g.students || [],
      studentCount: g.students?.length || 0,
    }));
  }
}