import { Injectable, Logger } from '@nestjs/common';
import { Applicant, Application, Program } from '@prisma/client';
import {
  ADMISSION_BASIS_LABELS,
  APPLICATION_SOURCE_LABELS,
  APPLICATION_STATUS_LABELS,
} from '../common/constants/application-labels';
import { RequiredDocumentsCheck } from '../common/utils/required-documents.util';
import { MailService } from './mail.service';
import { NotificationLogService } from './notification-log.service';
import { buildEmailHtml, statusToneFromCode } from './templates/email-layout';

type ApplicationWithRelations = Application & {
  applicant: Applicant;
  program: Program;
};

@Injectable()
export class ApplicationNotificationsService {
  private readonly logger = new Logger(ApplicationNotificationsService.name);
  private readonly appName = process.env.APP_NAME || 'CRM ПК';

  constructor(
    private mail: MailService,
    private log: NotificationLogService,
  ) {}

  async notifyCreated(app: ApplicationWithRelations): Promise<void> {
    const statusLabel = APPLICATION_STATUS_LABELS[app.status] ?? app.status;
    const subject = `${this.appName}: заявление №${app.id} принято`;
    const greeting = `Здравствуйте, ${app.applicant.fullName}!`;
    const intro =
      'Ваше заявление зарегистрировано в системе приёмной комиссии. Ниже — основные сведения.';

    const text = [
      greeting,
      '',
      intro,
      '',
      `Номер заявления: №${app.id}`,
      `Программа: ${app.program.code} — ${app.program.name}`,
      `Форма обучения: ${app.studyForm ?? app.program.studyForm}`,
      `Основание: ${ADMISSION_BASIS_LABELS[app.admissionBasis] ?? app.admissionBasis}`,
      `Источник: ${APPLICATION_SOURCE_LABELS[app.source] ?? app.source}`,
      `Текущий статус: ${statusLabel}`,
      '',
      'Мы сообщим об изменениях на этот email.',
      '',
      `— ${this.appName}`,
    ].join('\n');

    const html = buildEmailHtml({
      appName: this.appName,
      title: `Заявление №${app.id} принято`,
      preheader: `Заявление зарегистрировано. Статус: ${statusLabel}`,
      greeting,
      intro,
      rows: [
        { label: 'Номер заявления', value: `№${app.id}` },
        {
          label: 'Программа',
          value: `${app.program.code} — ${app.program.name}`,
        },
        {
          label: 'Форма обучения',
          value: app.studyForm ?? app.program.studyForm,
        },
        {
          label: 'Основание поступления',
          value: ADMISSION_BASIS_LABELS[app.admissionBasis] ?? app.admissionBasis,
        },
        {
          label: 'Источник',
          value: APPLICATION_SOURCE_LABELS[app.source] ?? app.source,
        },
        { label: 'Текущий статус', value: statusLabel },
      ],
    });

    await this.sendAndLog(app, 'application_created', subject, text, html);
  }

  private async sendAndLog(
    app: ApplicationWithRelations,
    type: string,
    subject: string,
    text: string,
    html: string,
  ): Promise<void> {
    const sent = await this.mail.send({
      to: app.applicant.email,
      subject,
      text,
      html,
    });
    await this.log.logEmail({
      applicationId: app.id,
      applicantId: app.applicantId,
      type,
      email: app.applicant.email,
      subject,
      message: text,
      sent,
    });
  }

  async notifyStatusChanged(
    app: ApplicationWithRelations,
    oldStatus: string,
    newStatus: string,
    comment?: string | null,
  ): Promise<void> {
    if (oldStatus === newStatus) return;

    const oldLabel = APPLICATION_STATUS_LABELS[oldStatus] ?? oldStatus;
    const newLabel = APPLICATION_STATUS_LABELS[newStatus] ?? newStatus;
    const subject = `${this.appName}: статус заявления №${app.id} изменён`;
    const greeting = `Здравствуйте, ${app.applicant.fullName}!`;
    const intro = `Статус вашего заявления №${app.id} обновлён.`;

    const text = [
      greeting,
      '',
      intro,
      '',
      `Программа: ${app.program.code} — ${app.program.name}`,
      `Было: ${oldLabel}`,
      `Стало: ${newLabel}`,
      comment?.trim() ? `\nКомментарий: ${comment.trim()}` : '',
      '',
      `— ${this.appName}`,
    ].join('\n');

    const html = buildEmailHtml({
      appName: this.appName,
      title: 'Статус заявления изменён',
      preheader: `${oldLabel} → ${newLabel}`,
      greeting,
      intro,
      rows: [
        { label: 'Номер заявления', value: `№${app.id}` },
        {
          label: 'Программа',
          value: `${app.program.code} — ${app.program.name}`,
        },
      ],
      statusChange: {
        from: oldLabel,
        to: newLabel,
        tone: statusToneFromCode(newStatus),
      },
      comment: comment ?? undefined,
    });

    await this.sendAndLog(app, 'application_status_changed', subject, text, html);
  }

  async notifyMissingDocuments(
    app: ApplicationWithRelations,
    check: RequiredDocumentsCheck,
  ): Promise<void> {
    if (!check.missing.length) return;

    const subject = `${this.appName}: недостающие документы для направления`;
    const greeting = `Здравствуйте, ${app.applicant.fullName}!`;
    const intro = `Для подачи заявления по направлению «${app.program.code} — ${app.program.name}» не хватает следующих документов:`;
    const listText = check.missing.map((name, i) => `${i + 1}. ${name}`).join('\n');

    const text = [
      greeting,
      '',
      intro,
      '',
      listText,
      '',
      `Номер заявления: №${app.id}`,
      'Пожалуйста, загрузите недостающие документы в личном кабинете или передайте в приёмную комиссию.',
      '',
      `— ${this.appName}`,
    ].join('\n');

    const html = buildEmailHtml({
      appName: this.appName,
      title: 'Недостающие документы',
      preheader: `Для направления «${app.program.name}» не хватает ${check.missing.length} документ(ов)`,
      greeting,
      intro,
      rows: [
        { label: 'Номер заявления', value: `№${app.id}` },
        {
          label: 'Направление',
          value: `${app.program.code} — ${app.program.name}`,
        },
        { label: 'Не хватает', value: check.missing.join(', ') },
      ],
      bulletList: check.missing,
    });

    await this.sendAndLog(app, 'missing_documents', subject, text, html);
  }

  sendCreated(app: ApplicationWithRelations): void {
    this.notifyCreated(app).catch((err) =>
      this.logger.error('notifyCreated failed', err),
    );
  }

  sendMissingDocuments(
    app: ApplicationWithRelations,
    check: RequiredDocumentsCheck,
  ): void {
    this.notifyMissingDocuments(app, check).catch((err) =>
      this.logger.error('notifyMissingDocuments failed', err),
    );
  }

  sendStatusChanged(
    app: ApplicationWithRelations,
    oldStatus: string,
    newStatus: string,
    comment?: string | null,
  ): void {
    this.notifyStatusChanged(app, oldStatus, newStatus, comment).catch((err) =>
      this.logger.error('notifyStatusChanged failed', err),
    );
  }
}
