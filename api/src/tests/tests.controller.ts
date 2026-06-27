import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Delete,
  Req,
} from '@nestjs/common';
import { TestsService } from './tests.service';

type AuthUser = {
  id: string;
  role: string;
};

@Controller('tests')
export class TestsController {
  constructor(private readonly testsService: TestsService) {}

  @Get('health')
  health() {
    return { ok: true, module: 'tests' };
  }

  @Get()
  async list(@Req() req: any) {
    const user: AuthUser = req.user;
    return this.testsService.listTests(user.role, user.id);
  }

  @Get(':id')
  async getTest(@Param('id') id: string) {
    return this.testsService.getTest(id);
  }

  @Post()
  async create(
    @Body() body: any,
    @Req() req: any,
  ) {
    const user: AuthUser = req.user;
    return this.testsService.createTest(body, user.role, user.id);
  }

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() body: any,
    @Req() req: any,
  ) {
    const user: AuthUser = req.user;
    return this.testsService.updateTest(id, body, user.role, user.id);
  }

  @Delete(':id')
  async remove(
    @Param('id') id: string,
    @Req() req: any,
  ) {
    const user: AuthUser = req.user;
    return this.testsService.deleteTest(id, user.role, user.id);
  }

  // Start => Attempt create
  @Post(':id/attempts/start')
  async startAttempt(
    @Param('id') testId: string,
    @Body() body: any,
    @Req() req: any,
  ) {
    const user: AuthUser = req.user;

    // For now:
    // - STUDENT starts own attempt using studentId = user.id
    // - Others can start by passing studentId in body (optional)
    const studentId: string =
      user.role === 'STUDENT' ? user.id : body.studentId;

    return this.testsService.startAttempt(
      testId,
      user.role,
      studentId,
    );
  }

  // Fetch questions/options for attempt.
  @Get('attempts/:attemptId/questions')
  async getAttemptQuestions(
    @Param('attemptId') attemptId: string,
    @Req() req: any,
  ) {
    // RBAC checks can be extended.
    return this.testsService.getAttemptQuestions(attemptId);
  }

  // Submit => Answers + score.
  @Post('attempts/:attemptId/submit')
  async submitAttempt(
    @Param('attemptId') attemptId: string,
    @Body() body: any,
    @Req() req: any,
  ) {
    const user: AuthUser = req.user;

    return this.testsService.submitAttempt(
      {
        attemptId,
        answers: body.answers,
      },
      user.role,
      user.id,
    );
  }
}


