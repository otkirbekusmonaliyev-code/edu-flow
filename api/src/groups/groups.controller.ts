import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
} from '@nestjs/common';

import { GroupsService } from './groups.service';
import { CreateGroupDto } from './dto/create-group.dto';
import { AddStudentDto } from './dto/add-student.dto';
import { RemoveStudentDto } from './dto/remove-student.dto';

@Controller('groups')
export class GroupsController {
  constructor(
    private readonly service: GroupsService,
  ) {}

  @Post()
  create(
    @Body()
    dto: CreateGroupDto,
  ) {
    return this.service.create(dto);
  }

  @Get()
  findAll(
    @Query()
    query: any,
  ) {
    return this.service.findAll(query);
  }

  @Get(':id')
  findOne(
    @Param('id')
    id: string,
  ) {
    return this.service.findOne(id);
  }

  @Put(':id')
  update(
    @Param('id')
    id: string,

    @Body()
    dto: any,
  ) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  remove(
    @Param('id')
    id: string,
  ) {
    return this.service.remove(id);
  }

  @Post('add-student')
  addStudent(
    @Body()
    dto: AddStudentDto,
  ) {
    return this.service.addStudent(
      dto.groupId,
      dto.studentId,
    );
  }

  @Post('remove-student')
  removeStudent(
    @Body()
    dto: RemoveStudentDto,
  ) {
    return this.service.removeStudent(
      dto.groupId,
      dto.studentId,
    );
  }
}