import { Injectable, Logger } from '@nestjs/common';
import { Applicant, Application, Payment, Program } from '@prisma/client';
import { MailService } from './mail.service';
import { NotificationLogService } from './notification-log.service';
import { buildEmailHtml } from './templates/email-layout';

type PaymentWithRelations = Payment & {
  application: Application & {
    applicant: Applicant;
    program: Program;
  };
};

@Injectable()
export class PaymentNotificationsService {
  private readonly logger = new Logger(PaymentNotificationsService.name);
  private readonly appName = process.env.APP_NAME || 'CRM ПК';

  constructor(
    private mail: MailService,
    private log: NotificationLogService,
  ) {}

  async notifyConfirmed(
    payment: PaymentWithRelations,
    paidAmount: number,
  ): Promise<void> {
    const app = payment.application;
    const subject = `${this.appName}: оплата по заявлению №${app.id} подтверждена`;
    const greeting = `Здравствуйте, ${app.applicant.fullName}!`;
    const intro = `Бухгалтерия подтвердила оплату по заявлению №${app.id}.`;

    const text = [
      greeting,
      '',
      intro,
      '',
      `Программа: ${app.program.code} — ${app.program.name}`,
      `Сумма платежа: ${paidAmount.toLocaleString('ru-RU')} ₽`,
      `Статус оплаты: ${payment.status === 'confirmed' ? 'оплачено полностью' : 'частично оплачено'}`,
      '',
      `— ${this.appName}`,
    ].join('\n');

    const html = buildEmailHtml({
      appName: this.appName,
      title: 'Оплата подтверждена',
      preheader: `Заявление №${app.id}: оплата ${paidAmount.toLocaleString('ru-RU')} ₽`,
      greeting,
      intro,
      rows: [
        { label: 'Заявление', value: `№${app.id}` },
        {
          label: 'Программа',
          value: `${app.program.code} — ${app.program.name}`,
        },
        {
          label: 'Сумма',
          value: `${paidAmount.toLocaleString('ru-RU')} ₽`,
        },
      ],
    });

    const sent = await this.mail.send({
      to: app.applicant.email,
      subject,
      text,
      html,
    });

    await this.log.logEmail({
      applicationId: app.id,
      applicantId: app.applicantId,
      type: 'payment_confirmed',
      email: app.applicant.email,
      subject,
      message: text,
      sent,
    });
  }

  sendConfirmed(payment: PaymentWithRelations, paidAmount: number): void {
    this.notifyConfirmed(payment, paidAmount).catch((err) =>
      this.logger.error('notifyPaymentConfirmed failed', err),
    );
  }
}
