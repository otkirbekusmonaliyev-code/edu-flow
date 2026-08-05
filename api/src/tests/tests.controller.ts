// api/src/tests/tests.controller.ts
import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards, Request } from '@nestjs/common';
import { TestsService } from './tests.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';

@Controller('tests')
@UseGuards(JwtAuthGuard, RolesGuard)
export class TestsController {
  constructor(private readonly testsService: TestsService) {}

  @Get()
  async listTests(@Request() req: any, @Query() query: any) {
    return this.testsService.listTests(req.user.role, req.user.id, query);
  }

  @Get('stats')
  async getStats() {
    return this.testsService.getStats();
  }

  @Get(':id')
  async getTest(@Param('id') id: string) {
    return this.testsService.getTest(id);
  }

  @Post()
  async createTest(@Request() req: any, @Body() body: any) {
    return this.testsService.createTest(body, req.user.role, req.user.id);
  }

  @Put(':id')
  async updateTest(@Param('id') id: string, @Body() body: any, @Request() req: any) {
    return this.testsService.updateTest(id, body, req.user.role, req.user.id);
  }

  @Delete(':id')
  async deleteTest(@Param('id') id: string, @Request() req: any) {
    return this.testsService.deleteTest(id, req.user.role, req.user.id);
  }

  @Post(':id/attempts/start')
  async startAttempt(@Param('id') testId: string, @Body() body: { studentId: string }) {
    return this.testsService.startAttempt(testId, body.studentId);
  }

  @Get('attempts/:attemptId/questions')
  async getAttemptQuestions(@Param('attemptId') attemptId: string) {
    return this.testsService.getAttemptQuestions(attemptId);
  }

  @Post('attempts/:attemptId/submit')
  async submitAttempt(@Param('attemptId') attemptId: string, @Body() body: any, @Request() req: any) {
    return this.testsService.submitAttempt({ ...body, attemptId }, req.user.role, req.user.id);
  }
}