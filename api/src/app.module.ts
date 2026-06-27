import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD, Reflector } from '@nestjs/core';

import { PrismaModule } from './prisma/prisma.module';

import { StudentsModule } from './students/students.module';
import { UsersModule } from './users/users.module';
import { TeachersModule } from './teachers/teachers.module';
import { CoursesModule } from './courses/courses.module';
import { LessonsModule } from './lessons/lessons.module';
import { AuthModule } from './auth/auth.module';
import { AttendanceModule } from './attendance/attendance.module';
import { PaymentsModule } from './payments/payments.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { BotModule } from './bot/bot.module';
import { ReportsModule } from './reports/reports.module';

import { JwtAuthGuard } from './auth/guards/jwt.guard';
import { RolesGuard } from './auth/guards/roles.guard';
import { GroupsModule } from './groups/groups.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),

    PrismaModule,

    UsersModule,
    StudentsModule,
    TeachersModule,
    GroupsModule,
    CoursesModule,
    LessonsModule,
    AuthModule,
    AttendanceModule,
    PaymentsModule,
    DashboardModule,
    BotModule,
    ReportsModule,

    // Tests (for /dashboard/tests)
  
    // TestsModule (added for /dashboard/tests)
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    // @ts-ignore
    require('./tests/tests.module').TestsModule,

    // --- Fix: tests module injection


  ],



  providers: [
    // 🔐 GLOBAL JWT GUARD
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },

    // 🧠 RBAC ROLE GUARD
    {
      provide: APP_GUARD,
      useClass: RolesGuard,
    },

    Reflector,
  ],
})
export class AppModule {}