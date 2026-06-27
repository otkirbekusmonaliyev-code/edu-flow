import { Injectable, OnModuleInit } from '@nestjs/common';
import { Telegraf } from 'telegraf';

import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class BotService implements OnModuleInit {
  private bot: Telegraf;

  constructor(
    private prisma: PrismaService,
  ) {
    this.bot = new Telegraf(
      process.env.BOT_TOKEN!,
    );
  }

  onModuleInit() {
    this.initBot();
  }

  private initBot() {
    this.bot.start(async (ctx) => {
      await ctx.reply(
        '🤖 EduFlow Botga xush kelibsiz!\n/statistics yozing',
      );
    });

    this.bot.command(
      'statistics',
      async (ctx) => {
        const students =
          await this.prisma.student.count();

        const groups =
          await this.prisma.group.count();

        const income =
          await this.prisma.payment.aggregate({
            _sum: {
              amount: true,
            },
          });

        await ctx.reply(
          `📊 EduFlow Stats

👨‍🎓 Students: ${students}
👥 Groups: ${groups}
💰 Income: ${income._sum?.amount || 0}`,
        );
      },
    );

    this.bot.launch();
  }
}