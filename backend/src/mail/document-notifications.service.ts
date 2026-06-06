import { Injectable, Logger } from '@nestjs/common';
import { Applicant, Document, DocumentType } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { DOCUMENT_STATUS_LABELS } from '../common/constants/document-labels';
import { MailService } from './mail.service';
import { NotificationLogService } from './notification-log.service';
import { buildEmailHtml, statusToneFromCode } from './templates/email-layout';
import { fixFilenameEncoding } from '../common/utils/filename.util';

type DocumentWithRelations = Document & {
  applicant: Applicant;
  documentType: DocumentType;
};

@Injectable()
export class DocumentNotificationsService {
  private readonly logger = new Logger(DocumentNotificationsService.name);
  private readonly appName = process.env.APP_NAME || 'CRM ПК';

  constructor(
    private mail: MailService,
    private log: NotificationLogService,
    private prisma: PrismaService,
  ) {}

  async notifyStatusChanged(
    doc: DocumentWithRelations,
    oldStatus: string,
    newStatus: string,
    comment?: string | null,
  ): Promise<void> {
    if (oldStatus === newStatus) return;

    const oldLabel = DOCUMENT_STATUS_LABELS[oldStatus] ?? oldStatus;
    const newLabel = DOCUMENT_STATUS_LABELS[newStatus] ?? newStatus;
    const typeName = doc.documentType.name;
    const fileName = fixFilenameEncoding(doc.fileName);

    const subject =
      newStatus === 'needs_clarification'
        ? `${this.appName}: уточнение по документу «${typeName}»`
        : `${this.appName}: статус документа «${typeName}» изменён`;

    const greeting = `Здравствуйте, ${doc.applicant.fullName}!`;
    const intro = `Изменён статус проверки документа «${typeName}».`;

    const text = [
      greeting,
      '',
      intro,
      '',
      `Файл: ${fileName}`,
      `Было: ${oldLabel}`,
      `Стало: ${newLabel}`,
      comment?.trim() ? `\nКомментарий: ${comment.trim()}` : '',
      '',
      `— ${this.appName}`,
    ].join('\n');

    const html = buildEmailHtml({
      appName: this.appName,
      title:
        newStatus === 'needs_clarification'
          ? 'Требуется уточнение по документу'
          : 'Статус документа изменён',
      preheader: `${typeName}: ${oldLabel} → ${newLabel}`,
      greeting,
      intro,
      rows: [
        { label: 'Тип документа', value: typeName },
        { label: 'Файл', value: fileName },
      ],
      statusChange: {
        from: oldLabel,
        to: newLabel,
        tone: statusToneFromCode(newStatus),
      },
      comment: comment ?? undefined,
    });

    const sent = await this.mail.send({
      to: doc.applicant.email,
      subject,
      text,
      html,
    });

    const application = await this.prisma.application.findFirst({
      where: { applicantId: doc.applicantId },
      orderBy: { createdAt: 'desc' },
    });
    if (application) {
      await this.log.logEmail({
        applicationId: application.id,
        applicantId: doc.applicantId,
        type: 'document_status_changed',
        email: doc.applicant.email,
        subject,
        message: text,
        sent,
      });
    }
  }

  sendStatusChanged(
    doc: DocumentWithRelations,
    oldStatus: string,
    newStatus: string,
    comment?: string | null,
  ): void {
    this.notifyStatusChanged(doc, oldStatus, newStatus, comment).catch((err) =>
      this.logger.error('notifyDocumentStatusChanged failed', err),
    );
  }
}
