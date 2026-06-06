import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';
import { RequiredDocumentsService } from '../applications/required-documents.service';
import { ApplicationNotificationsService } from '../mail/application-notifications.service';
import { PrismaService } from '../prisma/prisma.service';
import { mapDocument } from '../common/utils/mappers';
import { fixFilenameEncoding } from '../common/utils/filename.util';
import { DocumentNotificationsService } from '../mail/document-notifications.service';

const UPLOAD_DIR = path.join(process.cwd(), 'uploads');
const MAX_SIZE = 10 * 1024 * 1024;
const ALLOWED = ['.pdf', '.jpg', '.jpeg', '.png'];

@Injectable()
export class DocumentsService {
  constructor(
    private prisma: PrismaService,
    private notifications: DocumentNotificationsService,
    private applicationNotifications: ApplicationNotificationsService,
    private requiredDocuments: RequiredDocumentsService,
  ) {
    if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  }

  async findAll(params: { status?: string; applicantId?: number }) {
    const list = await this.prisma.document.findMany({
      where: {
        status: params.status,
        applicantId: params.applicantId,
      },
      include: { documentType: true },
      orderBy: { uploadedAt: 'desc' },
    });
    return list.map(mapDocument);
  }

  async findByApplication(applicationId: number) {
    const app = await this.prisma.application.findUnique({
      where: { id: applicationId },
    });
    if (!app) throw new NotFoundException('Заявление не найдено');
    return this.findAll({ applicantId: app.applicantId });
  }

  async upload(
    applicantId: number,
    documentTypeId: number,
    file: Express.Multer.File,
  ) {
    const ext = path.extname(file.originalname).toLowerCase();
    if (!ALLOWED.includes(ext)) {
      throw new BadRequestException('Допустимые форматы: PDF, JPG, PNG');
    }
    if (file.size > MAX_SIZE) {
      throw new BadRequestException('Максимальный размер файла: 10 МБ');
    }

    const dir = path.join(UPLOAD_DIR, String(applicantId));
    fs.mkdirSync(dir, { recursive: true });
    const fileName = `${documentTypeId}_${Date.now()}${ext}`;
    const filePath = path.join(dir, fileName);
    fs.writeFileSync(filePath, file.buffer);

    const doc = await this.prisma.document.create({
      data: {
        applicantId,
        documentTypeId,
        filePath: path.relative(process.cwd(), filePath).replace(/\\/g, '/'),
        fileName: fixFilenameEncoding(file.originalname),
        status: 'unchecked',
      },
      include: { documentType: true },
    });
    await this.syncApplicationStatuses(applicantId);
    return mapDocument(doc);
  }

  async updateStatus(
    id: number,
    status: string,
    comment: string | undefined,
    userId: number,
  ) {
    const existing = await this.prisma.document.findUnique({
      where: { id },
      include: { documentType: true, applicant: true },
    });
    if (!existing) throw new NotFoundException('Документ не найден');

    const doc = await this.prisma.document.update({
      where: { id },
      data: {
        status,
        comment,
        verifiedById: userId,
        verifiedAt: new Date(),
      },
      include: { documentType: true, applicant: true },
    });

    this.notifications.sendStatusChanged(
      doc,
      existing.status,
      status,
      comment,
    );

    await this.syncApplicationStatuses(existing.applicantId, userId);

    return mapDocument(doc);
  }

  private async syncApplicationStatuses(
    applicantId: number,
    userId?: number,
  ) {
    const skipStatuses = new Set(['needs_payment', 'paid']);
    const applications = await this.prisma.application.findMany({
      where: { applicantId },
      include: { applicant: true, program: true },
    });

    for (const app of applications) {
      if (skipStatuses.has(app.status)) continue;

      const check = await this.requiredDocuments.check(
        app.applicantId,
        app.programId,
      );

      let newStatus: string | null = null;
      if (!check.allUploaded) {
        newStatus = 'needs_clarification';
      } else {
        const allConfirmed = check.items.every(
          (item) => item.documentStatus === 'confirmed',
        );
        const anyIssue = check.items.some(
          (item) =>
            item.documentStatus === 'needs_clarification' ||
            item.documentStatus === 'rejected',
        );
        if (anyIssue) newStatus = 'needs_clarification';
        else if (allConfirmed) newStatus = 'approved';
      }

      if (!newStatus || newStatus === app.status) continue;

      const updated = await this.prisma.application.update({
        where: { id: app.id },
        data: { status: newStatus },
        include: { applicant: true, program: true },
      });

      await this.prisma.applicationStatusHistory.create({
        data: {
          applicationId: app.id,
          changedById: userId,
          oldStatus: app.status,
          newStatus,
          comment: 'Автоматически по результатам проверки документов',
        },
      });

      this.applicationNotifications.sendStatusChanged(
        updated,
        app.status,
        newStatus,
        'Автоматически по результатам проверки документов',
      );

      if (newStatus === 'needs_clarification' && check.missing.length) {
        this.applicationNotifications.sendMissingDocuments(updated, check);
      }
    }
  }

  private mimeType(filePath: string) {
    const ext = path.extname(filePath).toLowerCase();
    const map: Record<string, string> = {
      '.pdf': 'application/pdf',
      '.jpg': 'image/jpeg',
      '.jpeg': 'image/jpeg',
      '.png': 'image/png',
    };
    return map[ext] || 'application/octet-stream';
  }

  async getFileInfo(id: number) {
    const doc = await this.prisma.document.findUnique({ where: { id } });
    if (!doc) throw new NotFoundException('Документ не найден');
    const filePath = path.resolve(process.cwd(), doc.filePath);
    return {
      filePath,
      fileName: fixFilenameEncoding(doc.fileName),
      mimeType: this.mimeType(filePath),
    };
  }
}
