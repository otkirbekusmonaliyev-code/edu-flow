import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { PrismaModule } from '../prisma/prisma.module';

import { BotService } from './bot.service';
import { BotCron } from './cron/bot.cron';

@Module({
  imports: [
    PrismaModule,
    ScheduleModule.forRoot(), // ⬅️ SHU YERGA YOZILADI
  ],
  providers: [
    BotService,
    BotCron, // ⬅️ CRON CLASS SHU YERDA BO‘LADI
  ],
})
export class BotModule {}