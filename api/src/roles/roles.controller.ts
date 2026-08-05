// api/src/roles/roles.controller.ts
import {
  Controller,
  Get,
  Post,
  Put,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { RolesService } from './roles.service';
import { JwtAuthGuard } from '../auth/guards/jwt.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@Controller('roles')
@UseGuards(JwtAuthGuard, RolesGuard)
export class RolesController {
  constructor(private readonly rolesService: RolesService) {}

  @Get()
  @Roles('SUPER_ADMIN', 'ADMIN')
  findAll() {
    return this.rolesService.findAll();
  }

  @Get(':role')
  @Roles('SUPER_ADMIN', 'ADMIN')
  findOne(@Param('role') role: string) {
    return this.rolesService.findOne(role);
  }

  @Put(':role')
  @Roles('SUPER_ADMIN', 'ADMIN')
  update(@Param('role') role: string, @Body() dto: any) {
    return this.rolesService.update(role, dto);
  }

  @Get('check/:module/:action')
  async checkPermission(
    @Query('role') role: string,
    @Param('module') module: string,
    @Param('action') action: string,
  ) {
    if (!role) {
      return { hasPermission: false };
    }
    return this.rolesService.checkPermission(role, module, action);
  }

  @Post(':role/reset')
  @Roles('SUPER_ADMIN', 'ADMIN')
  reset(@Param('role') role: string) {
    return this.rolesService.reset(role);
  }
}