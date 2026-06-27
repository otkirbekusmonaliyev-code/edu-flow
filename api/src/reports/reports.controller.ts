import {
  Controller,
  Get,
  Post,
  Param,
} from '@nestjs/common';

import { ReportsService } from './reports.service';

@Controller('reports')
export class ReportsController {
  constructor(private service: ReportsService) {}

  @Get()
  findAll() {
    return this.service.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  // 📊 INCOME REPORT
  @Post('income')
  generateIncome() {
    return this.service.generateIncomeReport();
  }

  // 👨‍🎓 ATTENDANCE REPORT
  @Post('attendance')
  generateAttendance() {
    return this.service.generateAttendanceReport();
  }

  // 💸 DEBT REPORT
  @Post('debts')
  generateDebts() {
    return this.service.generateDebtReport();
  }
}