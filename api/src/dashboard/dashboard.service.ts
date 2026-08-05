// api/src/dashboard/dashboard.service.ts
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

interface Activity {
  id: string;
  type: string;
  message: string;
  createdAt: string;
}

@Injectable()
export class DashboardService {
  constructor(private prisma: PrismaService) {}

  async getStats() {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    // ─── Talabalar ───
    const totalStudents = await this.prisma.student.count({
      where: { isActive: true },
    });

    const activeStudents = await this.prisma.student.count({
      where: { isActive: true, isFrozen: false },
    });

    const inactiveStudents = await this.prisma.student.count({
      where: { isActive: false },
    });

    // ─── O'qituvchilar ───
    const totalTeachers = await this.prisma.teacher.count({
      where: { isActive: true },
    });

    // ─── Kurslar ───
    const totalCourses = await this.prisma.course.count({
      where: { isActive: true },
    });

    // ─── Guruhlar ───
    const totalGroups = await this.prisma.group.count({
      where: { isActive: true },
    });

    // ─── Bugungi davomat ───
    const presentToday = await this.prisma.attendance.count({
      where: {
        date: {
          gte: today,
          lt: new Date(today.getTime() + 24 * 60 * 60 * 1000),
        },
        status: 'PRESENT',
      },
    });

    const absentToday = await this.prisma.attendance.count({
      where: {
        date: {
          gte: today,
          lt: new Date(today.getTime() + 24 * 60 * 60 * 1000),
        },
        status: 'ABSENT',
      },
    });

    // ─── So'nggi aktivliklar ───
    const recentActivities = await this.getRecentActivities();

    return {
      totalStudents,
      totalTeachers,
      totalCourses,
      totalGroups,
      activeStudents,
      inactiveStudents,
      presentToday,
      absentToday,
      recentActivities,
    };
  }

  private async getRecentActivities(): Promise<Activity[]> {
    const activities: Activity[] = [];

    // 1. So'nggi qo'shilgan talabalar
    const students = await this.prisma.student.findMany({
      take: 3,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        createdAt: true,
      },
    });

    students.forEach((s) => {
      activities.push({
        id: `student-${s.id}`,
        type: 'student',
        message: `${s.firstName} ${s.lastName} talaba sifatida qo'shildi`,
        createdAt: s.createdAt.toISOString(),
      });
    });

    // 2. So'nggi qo'shilgan o'qituvchilar
    const teachers = await this.prisma.teacher.findMany({
      take: 2,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        createdAt: true,
      },
    });

    teachers.forEach((t) => {
      activities.push({
        id: `teacher-${t.id}`,
        type: 'teacher',
        message: `${t.firstName} ${t.lastName} o'qituvchi sifatida qo'shildi`,
        createdAt: t.createdAt.toISOString(),
      });
    });

    // 3. So'nggi qo'shilgan guruhlar
    const groups = await this.prisma.group.findMany({
      take: 2,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        name: true,
        course: {
          select: { name: true },
        },
        createdAt: true,
      },
    });

    groups.forEach((g) => {
      const courseText = g.course?.name ? ` (${g.course.name})` : '';
      activities.push({
        id: `group-${g.id}`,
        type: 'group',
        message: `"${g.name}" guruhi yaratildi${courseText}`,
        createdAt: g.createdAt.toISOString(),
      });
    });

    // 4. So'nggi qo'shilgan kurslar
    const courses = await this.prisma.course.findMany({
      take: 1,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        name: true,
        createdAt: true,
      },
    });

    courses.forEach((c) => {
      activities.push({
        id: `course-${c.id}`,
        type: 'course',
        message: `"${c.name}" kursi yaratildi`,
        createdAt: c.createdAt.toISOString(),
      });
    });

    // Vaqt bo'yicha tartiblash (eng yangi birinchi)
    return activities
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 8);
  }

  // ❌ Eski methodlar - o'chirildi
  // async getRecentPayments() { ... }
}