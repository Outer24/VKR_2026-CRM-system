import { Injectable, Logger } from '@nestjs/common';
import * as nodemailer from 'nodemailer';
import type { Transporter } from 'nodemailer';
import { resolveMailFrom } from './mail.utils';

export interface SendMailOptions {
  to: string;
  subject: string;
  text: string;
  html?: string;
}

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private transporter: Transporter | null = null;
  private readonly enabled: boolean;
  private readonly from: string;

  constructor() {
    const host = process.env.SMTP_HOST;
    const appName = process.env.APP_NAME || 'CRM ПК';
    const smtpUser = process.env.SMTP_USER?.trim();
    this.enabled = process.env.MAIL_ENABLED !== 'false' && Boolean(host);
    this.from = resolveMailFrom(process.env.MAIL_FROM, smtpUser, appName);

    if (this.enabled && host) {
      const port = Number(process.env.SMTP_PORT || 465);
      const user = smtpUser;
      const pass = process.env.SMTP_PASS;
      const secure =
        process.env.SMTP_SECURE === 'true' || port === 465;

      this.transporter = nodemailer.createTransport({
        host,
        port,
        secure,
        auth: user && pass ? { user, pass } : undefined,
        ...(port === 587 ? { requireTLS: true } : {}),
      });

      const isDevCapture =
        host === 'mailpit' ||
        port === 1025 ||
        process.env.SMTP_MODE === 'dev';

      if (isDevCapture) {
        this.logger.warn(
          `SMTP в режиме разработки (${host}:${port}): письма попадают в Mailpit. UI: http://localhost:8025`,
        );
      } else if (!user || !pass) {
        this.logger.error(
          'Боевой SMTP: задайте SMTP_USER и SMTP_PASS в backend/.env',
        );
      } else {
        if (process.env.MAIL_FROM && process.env.MAIL_FROM !== this.from) {
          this.logger.warn(
            `MAIL_FROM приведён к SMTP_USER (требование Mail.ru): ${this.from}`,
          );
        }
        this.logger.log(`SMTP: ${user} @ ${host}:${port}, From: ${this.from}`);
      }
    } else {
      this.logger.warn(
        'Почта отключена (задайте SMTP_HOST или MAIL_ENABLED=true)',
      );
    }
  }

  async send(options: SendMailOptions): Promise<boolean> {
    if (!options.to) {
      this.logger.warn('Пропуск письма: не указан email получателя');
      return false;
    }

    if (!this.enabled || !this.transporter) {
      this.logger.log(
        `[mail preview] To: ${options.to}\nSubject: ${options.subject}\n\n${options.text}`,
      );
      return false;
    }

    try {
      await this.transporter.sendMail({
        from: this.from,
        to: options.to,
        subject: options.subject,
        text: options.text,
        html: options.html ?? options.text.replace(/\n/g, '<br>'),
      });
      this.logger.log(`Письмо отправлено: ${options.to} — ${options.subject}`);
      return true;
    } catch (err) {
      this.logger.error(
        `Ошибка отправки на ${options.to}: ${err instanceof Error ? err.message : err}`,
      );
      return false;
    }
  }
}
