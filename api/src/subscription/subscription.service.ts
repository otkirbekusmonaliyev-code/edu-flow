import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

const CYCLE_DAYS = 30;
const AMOUNT = 200_000;

@Injectable()
export class SubscriptionService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll() {
    return this.prisma.subscriptionPayment.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  async getLastConfirmed() {
    return this.prisma.subscriptionPayment.findFirst({
      where: { status: 'CONFIRMED' },
      orderBy: { confirmedAt: 'desc' },
    });
  }

  async getStatus() {
    const last = await this.getLastConfirmed();
    const now = new Date();

    if (!last?.cycleEnd) {
      return {
        active: false,
        daysLeft: 0,
        cycleEnd: null,
        cycleStart: null,
        pct: 100,
      };
    }

    const end = new Date(last.cycleEnd);
    const start = new Date(last.cycleStart!);

    if (now > end) {
      return {
        active: false, daysLeft: 0,
        cycleEnd: end, cycleStart: start, pct: 100,
      };
    }

    const totalMs = end.getTime() - start.getTime();
    const passedMs = now.getTime() - start.getTime();
    const daysLeft = Math.ceil((end.getTime() - now.getTime()) / 86_400_000);
    const pct = Math.min(100, Math.round((passedMs / totalMs) * 100));

    return { active: true, daysLeft, cycleEnd: end, cycleStart: start, pct };
  }

  async createPaymentRequest(data: { screenshotUrl?: string; note?: string }) {
    const pending = await this.prisma.subscriptionPayment.findFirst({
      where: { status: 'PENDING' },
    });

    if (pending) {
      throw new BadRequestException(
        "Kutayotgan to'lov so'rovi allaqachon mavjud. Admin tasdiqlashini kuting.",
      );
    }

    const payment = await this.prisma.subscriptionPayment.create({
      data: {
        amount: AMOUNT,
        currency: 'UZS',
        screenshotUrl: data.screenshotUrl,
        note: data.note,
        status: 'PENDING',
      },
    });

    await this.notifyAdmin(payment.id, data.screenshotUrl);
    return payment;
  }

  async confirm(paymentId: string, adminId: string) {
    const payment = await this.prisma.subscriptionPayment.findUnique({
      where: { id: paymentId },
    });
    if (!payment) throw new NotFoundException("To'lov topilmadi");
    if (payment.status === 'CONFIRMED') throw new BadRequestException("Bu to'lov allaqachon tasdiqlangan");

    const now = new Date();
    const end = new Date(now.getTime() + CYCLE_DAYS * 86_400_000);

    return this.prisma.subscriptionPayment.update({
      where: { id: paymentId },
      data: { status: 'CONFIRMED', confirmedAt: now, confirmedBy: adminId, cycleStart: now, cycleEnd: end },
    });
  }

  async reject(paymentId: string, adminId: string, reason?: string) {
    const payment = await this.prisma.subscriptionPayment.findUnique({ where: { id: paymentId } });
    if (!payment) throw new NotFoundException("To'lov topilmadi");

    return this.prisma.subscriptionPayment.update({
      where: { id: paymentId },
      data: { status: 'REJECTED', confirmedAt: new Date(), confirmedBy: adminId, note: reason },
    });
  }

  async uploadScreenshot(data: { file: string; filename: string; mimeType: string }): Promise<{ url: string }> {
    const fs = await import('fs');
    const path = await import('path');
    const uploadsDir = path.join(process.cwd(), 'uploads', 'screenshots');
    if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

    const base64Data = data.file.replace(/^data:image\/\w+;base64,/, '');
    const ext = data.mimeType.split('/')[1] ?? 'jpg';
    const filename = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
    const filepath = path.join(uploadsDir, filename);
    fs.writeFileSync(filepath, Buffer.from(base64Data, 'base64'));

    const appUrl = process.env.APP_URL ?? 'http://localhost:3000';
    return { url: `${appUrl}/uploads/screenshots/${filename}` };
  }

  async notifyAdmin(paymentId: string, screenshotUrl?: string) {
    const token = process.env.BOT_TOKEN;
    const chatId = process.env.ADMIN_CHAT_ID;
    if (!token || !chatId) return;

    try {
      await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: chatId,
          text: `💳 *Yangi to'lov so'rovi*\n\nMiqdor: *${AMOUNT.toLocaleString()} so'm*\nID: \`${paymentId}\`\nVaqt: ${new Date().toLocaleString('uz-UZ')}`,
          parse_mode: 'Markdown',
          reply_markup: {
            inline_keyboard: [[
              { text: '✅ Tasdiqlash', callback_data: `confirm_payment:${paymentId}` },
              { text: '❌ Rad etish', callback_data: `reject_payment:${paymentId}` },
            ]],
          },
        }),
      });
    } catch (e) {}
  }

  async notifyUser(paymentId: string, confirmed: boolean) {
    const token = process.env.BOT_TOKEN;
    const chatId = process.env.ADMIN_CHAT_ID;
    if (!token || !chatId) return;

    try {
      await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: chatId,
          text: confirmed
            ? `✅ To'lov tasdiqlandi! Obuna yangilandi. ID: ${paymentId}`
            : `❌ To'lov rad etildi. Murojaat: +99894-109-33-50. ID: ${paymentId}`,
        }),
      });
    } catch (e) {}
  }
}