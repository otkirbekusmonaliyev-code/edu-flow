// api/src/auth/auth.service.ts
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwt: JwtService,
  ) {}

  async login(data: { phone: string; password: string }) {
    const normalizedPhone = data.phone.trim();

    const user = await this.prisma.user.findUnique({
      where: { phone: normalizedPhone },
    });

    if (!user) {
      throw new UnauthorizedException({
        message: "Bunday ma'lumotlar mavjud emas",
      });
    }

    if (!user.isActive) {
      throw new UnauthorizedException({
        message: 'Sizning hisobingiz faol emas',
      });
    }

    const isPasswordValid = await bcrypt.compare(data.password, user.password);

    if (!isPasswordValid) {
      throw new UnauthorizedException({
        message: "Bunday ma'lumotlar mavjud emas",
      });
    }

    const payload = {
      sub: user.id,
      id: user.id,
      phone: user.phone,
      role: user.role,
      firstName: user.firstName,
      lastName: user.lastName,
    };

    const accessToken = this.jwt.sign(payload);

    return {
      success: true,
      accessToken: accessToken,
      token: accessToken,
      user: {
        id: user.id,
        phone: user.phone,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        isActive: user.isActive,
      },
    };
  }
}