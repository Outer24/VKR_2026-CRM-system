import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class NotificationLogService {
  private readonly logger = new Logger(NotificationLogService.name);

  constructor(private prisma: PrismaService) {}

  async logEmail(params: {
    applicationId: number;
    applicantId: number;
    type: string;
    email: string;
    subject: string;
    message: string;
    sent: boolean;
  }): Promise<void> {
    try {
      await this.prisma.notification.create({
        data: {
          applicationId: params.applicationId,
          applicantId: params.applicantId,
          type: params.type,
          email: params.email,
          subject: params.subject,
          message: params.message,
          status: params.sent ? 'sent' : 'failed',
          sentAt: params.sent ? new Date() : null,
        },
      });
    } catch (err) {
      this.logger.error(
        `Не удалось сохранить уведомление в журнал: ${err instanceof Error ? err.message : err}`,
      );
    }
  }
}
