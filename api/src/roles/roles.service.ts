// api/src/roles/roles.service.ts
import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Prisma } from '@prisma/client';

@Injectable()
export class RolesService {
  constructor(private prisma: PrismaService) {}

  private getDefaultRoles() {
    return [
      // ── SUPER_ADMIN ──
      {
        role: 'SUPER_ADMIN',
        label: 'Super Admin',
        description: 'Tizimning to\'liq nazorati',
        permissions: {
          Dashboard: { view: true, create: false, edit: false, delete: false },
          Students: { view: true, create: true, edit: true, delete: true },
          Teachers: { view: true, create: true, edit: true, delete: true },
          Courses: { view: true, create: true, edit: true, delete: true },
          Groups: { view: true, create: true, edit: true, delete: true },
          Payments: { view: true, create: true, edit: true, delete: true },
          Attendance: { view: true, create: false, edit: false, delete: false },
          Users: { view: true, create: true, edit: true, delete: true },
          Roles: { view: true, create: false, edit: false, delete: false },
          Tests: { view: true, create: true, edit: true, delete: true },
          Reports: { view: true, create: true, edit: false, delete: false },
        },
      },

      // ── ADMIN ──
      {
        role: 'ADMIN',
        label: 'Admin',
        description: 'Kundalik boshqaruv',
        permissions: {
          Dashboard: { view: true, create: false, edit: false, delete: false },
          Students: { view: true, create: true, edit: true, delete: true },
          Teachers: { view: true, create: true, edit: true, delete: true },
          Courses: { view: true, create: true, edit: true, delete: true },
          Groups: { view: true, create: true, edit: true, delete: true },
          Payments: { view: true, create: true, edit: true, delete: true },
          Attendance: { view: true, create: false, edit: false, delete: false },
          Users: { view: true, create: true, edit: true, delete: true },
          Roles: { view: true, create: false, edit: false, delete: false },
          Tests: { view: true, create: true, edit: true, delete: true },
          Reports: { view: true, create: true, edit: false, delete: false },
        },
      },

      // ── TEACHER ──
      {
        role: 'TEACHER',
        label: "O'qituvchi",
        description: 'O\'z kurslari va guruhlarini boshqarish',
        permissions: {
          Dashboard: { view: true, create: false, edit: false, delete: false },
          Students: { view: true, create: true, edit: true, delete: false },
          Teachers: { view: true, create: false, edit: false, delete: false },
          Courses: { view: true, create: false, edit: false, delete: false },
          Groups: { view: true, create: false, edit: false, delete: false },
          Payments: { view: false, create: false, edit: false, delete: false },
          Attendance: { view: true, create: true, edit: true, delete: true },
          Users: { view: false, create: false, edit: false, delete: false },
          Roles: { view: false, create: false, edit: false, delete: false },
          Tests: { view: true, create: true, edit: true, delete: true },
          Reports: { view: false, create: false, edit: false, delete: false },
        },
      },

      // ── ACCOUNTANT ──
      {
        role: 'ACCOUNTANT',
        label: 'Buxgalter',
        description: 'Moliyaviy boshqaruv',
        permissions: {
          Dashboard: { view: true, create: false, edit: false, delete: false },
          Students: { view: true, create: false, edit: false, delete: false },
          Teachers: { view: true, create: false, edit: false, delete: false },
          Courses: { view: true, create: false, edit: false, delete: false },
          Groups: { view: true, create: false, edit: false, delete: false },
          Payments: { view: true, create: true, edit: true, delete: true },
          Attendance: { view: true, create: false, edit: false, delete: false },
          Users: { view: false, create: false, edit: false, delete: false },
          Roles: { view: false, create: false, edit: false, delete: false },
          Tests: { view: true, create: false, edit: false, delete: false },
          Reports: { view: true, create: true, edit: false, delete: false },
        },
      },

      // ── STUDENT ── (faqat view)
      {
        role: 'STUDENT',
        label: 'Talaba',
        description: 'O\'qish va test ishlash',
        permissions: {
          Dashboard: { view: true, create: false, edit: false, delete: false }, // ✅ view=true
          Students: { view: false, create: false, edit: false, delete: false },
          Teachers: { view: false, create: false, edit: false, delete: false },
          Courses: { view: false, create: false, edit: false, delete: false },
          Groups: { view: false, create: false, edit: false, delete: false },
          Payments: { view: false, create: false, edit: false, delete: false },
          Attendance: { view: true, create: false, edit: false, delete: false },
          Users: { view: false, create: false, edit: false, delete: false },
          Roles: { view: false, create: false, edit: false, delete: false },
          Tests: { view: true, create: false, edit: false, delete: false },
          Reports: { view: false, create: false, edit: false, delete: false },
        },
      },
    ];
  }

  // ── Barcha rollarni olish ──
  async findAll() {
    const savedRoles = await this.prisma.rolePermission.findMany();

    if (savedRoles.length > 0) {
      return savedRoles;
    }

    const defaultRoles = this.getDefaultRoles();
    for (const role of defaultRoles) {
      await this.prisma.rolePermission.upsert({
        where: { role: role.role },
        update: {
          label: role.label,
          description: role.description,
          permissions: role.permissions as Prisma.InputJsonValue,
        },
        create: {
          role: role.role,
          label: role.label,
          description: role.description,
          permissions: role.permissions as Prisma.InputJsonValue,
        },
      });
    }

    return defaultRoles;
  }

  // ── Bitta rolni olish ──
  async findOne(role: string) {
    const roleData = await this.prisma.rolePermission.findUnique({
      where: { role },
    });

    if (!roleData) {
      const defaultRoles = this.getDefaultRoles();
      const found = defaultRoles.find(r => r.role === role);
      if (!found) throw new NotFoundException('Rol topilmadi');
      return found;
    }

    return roleData;
  }

  // ── Rolni yangilash ──
  async update(role: string, dto: any) {
    const existing = await this.prisma.rolePermission.findUnique({
      where: { role },
    });

    if (!existing) {
      throw new NotFoundException('Rol topilmadi');
    }

    return this.prisma.rolePermission.update({
      where: { role },
      data: {
        label: dto.label,
        description: dto.description,
        permissions: dto.permissions as Prisma.InputJsonValue,
        updatedAt: new Date(),
      },
    });
  }

  // ── Ruxsatni tekshirish ──
  async checkPermission(role: string, module: string, action: string) {
    const roleData = await this.prisma.rolePermission.findUnique({
      where: { role },
    });

    if (!roleData) {
      const defaultRoles = this.getDefaultRoles();
      const found = defaultRoles.find(r => r.role === role);
      if (!found) return { hasPermission: false };
      const permissions = found.permissions as any;
      return { hasPermission: permissions[module]?.[action] || false };
    }

    const permissions = roleData.permissions as any;
    return { hasPermission: permissions[module]?.[action] || false };
  }

  // ── Rolni default ga qaytarish ──
  async reset(role: string) {
    const defaultRoles = this.getDefaultRoles();
    const defaultRole = defaultRoles.find(r => r.role === role);

    if (!defaultRole) {
      throw new NotFoundException('Rol topilmadi');
    }

    const existing = await this.prisma.rolePermission.findUnique({
      where: { role },
    });

    if (!existing) {
      throw new NotFoundException('Rol topilmadi');
    }

    return this.prisma.rolePermission.update({
      where: { role },
      data: {
        label: defaultRole.label,
        description: defaultRole.description,
        permissions: defaultRole.permissions as Prisma.InputJsonValue,
        updatedAt: new Date(),
      },
    });
  }
}