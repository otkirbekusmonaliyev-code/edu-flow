import { Injectable } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';

import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class BotCron {
constructor(
private prisma: PrismaService,
) {}

@Cron('0 8 * * *')
async morningReport() {
const students =
await this.prisma.student.count();


const groups =
  await this.prisma.group.count();

console.log(
  `Students: ${students}, Groups: ${groups}`,
);


}

@Cron('0 14 * * *')
async middayReport() {
const income =
await this.prisma.payment.aggregate({
_sum: {
amount: true,
},
});


console.log(
  `Income: ${
    income._sum?.amount || 0
  }`,
);

}

@Cron('0 20 * * *')
async eveningReport() {
const payments =
await this.prisma.payment.count();


console.log(
  `Payments count: ${payments}`,
);


}
}
