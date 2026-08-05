// api/src/students/students.controller.ts
import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  Put,
} from '@nestjs/common';
import { StudentsService } from './students.service';
import { CreateStudentDto } from './dto/create-student.dto';
import { UpdateStudentDto } from './dto/update-student.dto';
import { QueryStudentsDto } from './dto/query-students.dto';

@Controller('students')
export class StudentsController {
  constructor(private readonly studentsService: StudentsService) {}

  @Post()
  create(@Body() createStudentDto: CreateStudentDto) {
    return this.studentsService.create(createStudentDto);
  }

  @Get()
  findAll(@Query() query: QueryStudentsDto) {
    return this.studentsService.findAll(query);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.studentsService.findOne(id);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() updateStudentDto: UpdateStudentDto) {
    return this.studentsService.update(id, updateStudentDto);
  }

  @Patch(':id')
  patch(@Param('id') id: string, @Body() updateStudentDto: UpdateStudentDto) {
    return this.studentsService.update(id, updateStudentDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.studentsService.remove(id);
  }

  // ✅ Talabani muzlatish
  @Post(':id/freeze')
  freezeStudent(@Param('id') id: string) {
    return this.studentsService.freezeStudent(id);
  }

  // ✅ Talabani muzlatishdan chiqarish
  @Post(':id/unfreeze')
  unfreezeStudent(@Param('id') id: string) {
    return this.studentsService.unfreezeStudent(id);
  }

  // ✅ Tugash sanasi yaqinlashgan talabalar
  @Get('expiring')
  getExpiringStudents(@Query('days') days?: string) {
    return this.studentsService.getExpiringStudents(days ? Number(days) : 1);
  }
}