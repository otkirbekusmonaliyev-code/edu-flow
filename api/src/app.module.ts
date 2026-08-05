import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD, Reflector } from '@nestjs/core';

import { PrismaModule }       from './prisma/prisma.module';
import { AuthModule }         from './auth/auth.module';
import { UsersModule }        from './users/users.module';
import { StudentsModule }     from './students/students.module';
import { TeachersModule }     from './teachers/teachers.module';
import { GroupsModule }       from './groups/groups.module';
import { CoursesModule }      from './courses/courses.module';
import { LessonsModule }      from './lessons/lessons.module';
import { AttendanceModule }   from './attendance/attendance.module';
import { PaymentsModule }     from './payments/payments.module';
import { DashboardModule }    from './dashboard/dashboard.module';
import { RolesModule } from './roles/roles.module';
import { ReportsModule }      from './reports/reports.module';
import { TestsModule }        from './tests/tests.module';
import { SubscriptionModule } from './subscription/subscription.module';
import { BotModule }          from './bot/bot.module';

import { JwtAuthGuard } from './auth/guards/jwt.guard';
import { RolesGuard }   from './auth/guards/roles.guard';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    AuthModule,
    UsersModule,
    StudentsModule,
    TeachersModule,
    GroupsModule,
    CoursesModule,
    LessonsModule,
    AttendanceModule,
    PaymentsModule,
    DashboardModule,
    ReportsModule,
    TestsModule,
    SubscriptionModule,
    RolesModule,
    // BotModule,
  ],
  providers: [
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
    Reflector,
  ],
})
export class AppModule {}