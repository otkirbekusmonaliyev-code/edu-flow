import { Body, Controller, Post } from '@nestjs/common';
import { AuthService } from './auth.service';
import { Public } from './decorators/public.decorator';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
  ) { }

  @Post('login')
  @Public()
  login(
    @Body()
    dto: {
      email: string;
      password: string;
    },
  ) {
    return this.authService.login(dto);
  }
} 