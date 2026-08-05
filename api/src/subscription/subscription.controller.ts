import {
    Controller,
    Get,
    Post,
    Body,
    Param,
    UseGuards,
} from '@nestjs/common';
import { SubscriptionService } from './subscription.service';
import { JwtAuthGuard } from '../auth/guards/jwt.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Public } from '../auth/decorators/public.decorator';

@Controller('subscription')
@UseGuards(JwtAuthGuard)
export class SubscriptionController {
    constructor(private readonly service: SubscriptionService) { }

    // Joriy obuna holati
    @Get('status')
    getStatus() {
        return this.service.getStatus();
    }

    // Barcha to'lovlar (faqat admin)
    @Get('payments')
    findAll() {
        return this.service.findAll();
    }

    // Yangi to'lov so'rovi
    @Post('request')
    createRequest(
        @Body() body: { screenshotUrl?: string; note?: string },
    ) {
        return this.service.createPaymentRequest(body);
    }

    // Admin tasdiqlash
    @Post('confirm/:id')
    confirm(
        @Param('id') id: string,
        @CurrentUser() user: any,
    ) {
        return this.service.confirm(id, user.id);
    }

    // Admin rad etish
    @Post('reject/:id')
    reject(
        @Param('id') id: string,
        @CurrentUser() user: any,
        @Body() body: { reason?: string },
    ) {
        return this.service.reject(id, user.id, body.reason);
    }

    // Telegram webhook (bot callback)
    @Post('telegram-webhook')
    @Public()
    async telegramWebhook(@Body() body: any) {
        const callback = body?.callback_query;
        if (!callback) return { ok: true };

        const data = callback?.data ?? '';
        const messageId = callback?.message?.message_id;
        const chatId = callback?.message?.chat?.id;
        const token = process.env.BOT_TOKEN!;

        if (data.startsWith('confirm_payment:')) {
            const paymentId = data.replace('confirm_payment:', '');
            await this.service.confirm(paymentId, 'telegram-admin');
            await this.service.notifyUser(paymentId, true);

            // Telegram tugmalarini o'chirish
            await fetch(`https://api.telegram.org/bot${token}/editMessageReplyMarkup`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    chat_id: chatId, message_id: messageId,
                    reply_markup: { inline_keyboard: [] },
                }),
            });

            await fetch(`https://api.telegram.org/bot${token}/answerCallbackQuery`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    callback_query_id: callback.id,
                    text: '✅ To\'lov tasdiqlandi!',
                }),
            });
        }

        if (data.startsWith('reject_payment:')) {
            const paymentId = data.replace('reject_payment:', '');
            await this.service.reject(paymentId, 'telegram-admin', 'Telegram orqali rad etildi');
            await this.service.notifyUser(paymentId, false);

            await fetch(`https://api.telegram.org/bot${token}/editMessageReplyMarkup`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    chat_id: chatId, message_id: messageId,
                    reply_markup: { inline_keyboard: [] },
                }),
            });

            await fetch(`https://api.telegram.org/bot${token}/answerCallbackQuery`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    callback_query_id: callback.id,
                    text: '❌ Rad etildi',
                }),
            });
        }

        return { ok: true };
    }

    @Post('upload-screenshot')
    async uploadScreenshot(
        @Body() body: { file: string; filename: string; mimeType: string },
    ) {
        // Base64 rasmni diskka saqlaymiz
        const fs = await import('fs');
        const path = await import('path');

        const uploadsDir = path.join(process.cwd(), 'uploads', 'screenshots');
        if (!fs.existsSync(uploadsDir)) {
            fs.mkdirSync(uploadsDir, { recursive: true });
        }

        const base64Data = body.file.replace(/^data:image\/\w+;base64,/, '');
        const ext = body.mimeType.split('/')[1] ?? 'jpg';
        const filename = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
        const filepath = path.join(uploadsDir, filename);

        fs.writeFileSync(filepath, Buffer.from(base64Data, 'base64'));

        const appUrl = process.env.APP_URL ?? 'http://localhost:3000';
        return { url: `${appUrl}/uploads/screenshots/${filename}` };
    }
}