import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Application, Program } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { mapApplication } from '../common/utils/mappers';
import { ApplicationNotificationsService } from '../mail/application-notifications.service';
import {
  buildApplicationHtml,
  buildApplicationPdfBuffer,
} from './application-document.util';
import { CreateApplicationDto } from './dto/create-application.dto';
import { RequiredDocumentsService } from './required-documents.service';
import { UpdateApplicationStatusDto } from './dto/update-status.dto';

const MAX_APPLICATIONS_PER_APPLICANT = 3;

@Injectable()
export class ApplicationsService {
  constructor(
    private prisma: PrismaService,
    private notifications: ApplicationNotificationsService,
    private requiredDocuments: RequiredDocumentsService,
  ) {}

  private include = {
    applicant: true,
    program: true,
    responsibleUser: { select: { fullName: true } },
  };

  async findAll(params: { status?: string; applicantId?: number }) {
    const list = await this.prisma.application.findMany({
      where: {
        status: params.status,
        applicantId: params.applicantId,
      },
      include: this.include,
      orderBy: { createdAt: 'desc' },
    });
    return list.map(mapApplication);
  }

  async findOne(id: number) {
    const app = await this.prisma.application.findUnique({
      where: { id },
      include: this.include,
    });
    if (!app) throw new NotFoundException('Заявление не найдено');
    return mapApplication(app);
  }

  async create(dto: CreateApplicationDto, userId: number) {
    const program = await this.prisma.program.findUnique({
      where: { id: dto.programId },
    });
    if (!program) throw new NotFoundException('Программа не найдена');

    const applicationsCount = await this.prisma.application.count({
      where: { applicantId: dto.applicantId },
    });
    if (applicationsCount >= MAX_APPLICATIONS_PER_APPLICANT) {
      throw new BadRequestException(
        `Абитуриент может подать не более ${MAX_APPLICATIONS_PER_APPLICANT} заявлений`,
      );
    }

    const docCheck = await this.requiredDocuments.check(
      dto.applicantId,
      dto.programId,
    );

    const app = await this.prisma.application.create({
      data: {
        applicantId: dto.applicantId,
        programId: dto.programId,
        source: dto.source,
        admissionBasis: dto.admissionBasis,
        studyForm: dto.studyForm ?? program.studyForm,
        status: docCheck.allUploaded ? 'new' : 'needs_clarification',
        responsibleUserId: userId,
      },
      include: this.include,
    });

    this.notifications.sendCreated(app);
    if (!docCheck.allUploaded) {
      this.notifications.sendMissingDocuments(app, docCheck);
    }

    return {
      ...mapApplication(app),
      requiredDocuments: docCheck,
      missingDocumentsNotificationSent: !docCheck.allUploaded,
    };
  }

  async updateStatus(id: number, dto: UpdateApplicationStatusDto, userId: number) {
    const app = await this.prisma.application.findUnique({ where: { id } });
    if (!app) throw new NotFoundException('Заявление не найдено');

    const updated = await this.prisma.application.update({
      where: { id },
      data: { status: dto.status },
      include: this.include,
    });

    await this.prisma.applicationStatusHistory.create({
      data: {
        applicationId: id,
        changedById: userId,
        oldStatus: app.status,
        newStatus: dto.status,
        comment: dto.comment,
      },
    });

    this.notifications.sendStatusChanged(
      updated,
      app.status,
      dto.status,
      dto.comment,
    );

    if (dto.status === 'needs_payment') {
      await this.ensurePaymentRecord(updated);
    }

    return mapApplication(updated);
  }

  private async ensurePaymentRecord(
    app: Application & { program?: Program | null },
  ) {
    const existing = await this.prisma.payment.count({
      where: { applicationId: app.id },
    });
    if (existing > 0) return;

    const program =
      app.program ??
      (await this.prisma.program.findUnique({ where: { id: app.programId } }));
    if (!program || program.price <= 0) return;

    await this.prisma.payment.create({
      data: {
        applicationId: app.id,
        paymentType: 'Оплата обучения (1 семестр)',
        totalAmount: program.price,
        requiredAmount: program.price,
        paidAmount: 0,
        remainingAmount: program.price,
        status: 'awaiting',
      },
    });
  }

  async getHistory(id: number) {
    const list = await this.prisma.applicationStatusHistory.findMany({
      where: { applicationId: id },
      include: { changedBy: true },
      orderBy: { changedAt: 'desc' },
    });
    return list.map((h) => ({
      id: h.id,
      applicationId: h.applicationId,
      oldStatus: h.oldStatus,
      newStatus: h.newStatus,
      comment: h.comment,
      changedBy: h.changedBy?.fullName ?? 'Система',
      changedAt: h.changedAt.toISOString(),
    }));
  }

  async getPdfHtml(id: number) {
    const app = await this.findApplicationForDocument(id);
    return buildApplicationHtml(app);
  }

  async getPdfBuffer(id: number): Promise<Buffer> {
    const app = await this.findApplicationForDocument(id);
    return buildApplicationPdfBuffer(app);
  }

  private async findApplicationForDocument(id: number) {
    const app = await this.prisma.application.findUnique({
      where: { id },
      include: { applicant: true, program: true },
    });
    if (!app) throw new NotFoundException('Заявление не найдено');
    return app;
  }
}
