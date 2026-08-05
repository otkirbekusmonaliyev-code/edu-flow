// api/src/attendance/attendance.controller.ts
import {
  Body,
  Controller,
  Get,
  Post,
  Query,
  Param,
  UseGuards,
  Request,
} from '@nestjs/common';
import { AttendanceService } from './attendance.service';
import { JwtAuthGuard } from '../auth/guards/jwt.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@Controller('attendance')
@UseGuards(JwtAuthGuard, RolesGuard)
export class AttendanceController {
  constructor(private readonly service: AttendanceService) {}

  @Get()
  findAll(@Query() query: any) {
    return this.service.findAll(query);
  }

  // ✅ Yangi endpoint - GROUP + DATE
  @Get('group/:groupId/date/:date')
  findByGroupAndDate(
    @Param('groupId') groupId: string,
    @Param('date') date: string,
  ) {
    return this.service.findByGroupAndDate(groupId, date);
  }

  @Get('groups/my')
  @Roles('TEACHER', 'SUPER_ADMIN', 'ADMIN')
  getTeacherGroups(@Request() req: any) {
    return this.service.getTeacherGroups(req.user.id);
  }

  @Post('bulk')
  bulkCreate(@Body() body: { records: any[] }) {
    return this.service.bulkCreate(body.records);
  }

  @Get('stats')
  getStats(@Query('groupId') groupId: string) {
    return this.service.getStats(groupId);
  }
}