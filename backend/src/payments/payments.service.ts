import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';
import { ApplicationNotificationsService } from '../mail/application-notifications.service';
import { PaymentNotificationsService } from '../mail/payment-notifications.service';
import { PrismaService } from '../prisma/prisma.service';
import { mapPayment } from '../common/utils/mappers';

const UPLOAD_DIR = path.join(process.cwd(), 'uploads', 'payments');

@Injectable()
export class PaymentsService {
  constructor(
    private prisma: PrismaService,
    private paymentNotifications: PaymentNotificationsService,
    private applicationNotifications: ApplicationNotificationsService,
  ) {
    if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  }

  private include = {
    application: { include: { applicant: true, program: true } },
  };

  async findAll(params: { status?: string; applicantId?: number }) {
    const list = await this.prisma.payment.findMany({
      where: {
        status: params.status,
        application: params.applicantId
          ? { applicantId: params.applicantId }
          : undefined,
      },
      include: this.include,
      orderBy: { id: 'asc' },
    });
    return list.map(mapPayment);
  }

  async confirm(
    paymentId: number,
    paidAmount: number,
    paymentDate: string,
    comment: string | undefined,
    file: Express.Multer.File,
    userId: number,
  ) {
    if (!file) throw new BadRequestException('Прикрепите платёжный документ');

    const payment = await this.prisma.payment.findUnique({
      where: { id: paymentId },
      include: { application: true },
    });
    if (!payment) throw new NotFoundException('Оплата не найдена');

    const fileName = `payment_${paymentId}_${Date.now()}${path.extname(file.originalname)}`;
    const filePath = path.join(UPLOAD_DIR, fileName);
    fs.writeFileSync(filePath, file.buffer);

    const newPaid = payment.paidAmount + paidAmount;
    const remaining = Math.max(0, payment.requiredAmount - newPaid);
    const status =
      remaining === 0 ? 'confirmed' : newPaid > 0 ? 'partial' : 'awaiting';

    const updated = await this.prisma.payment.update({
      where: { id: paymentId },
      data: {
        paidAmount: newPaid,
        remainingAmount: remaining,
        status,
        paymentDate: new Date(paymentDate),
        paymentDocumentPath: path.relative(process.cwd(), filePath).replace(/\\/g, '/'),
        comment: comment ?? 'Подтверждено бухгалтерией',
        confirmedById: userId,
        confirmedAt: new Date(),
      },
      include: this.include,
    });

    const appPayments = await this.prisma.payment.findMany({
      where: { applicationId: payment.applicationId },
    });
    if (appPayments.every((p) => p.status === 'confirmed')) {
      const app = await this.prisma.application.findUnique({
        where: { id: payment.applicationId },
        include: { applicant: true, program: true },
      });
      if (app && app.status !== 'paid') {
        const oldStatus = app.status;
        const paidApp = await this.prisma.application.update({
          where: { id: payment.applicationId },
          data: { status: 'paid' },
          include: { applicant: true, program: true },
        });
        await this.prisma.applicationStatusHistory.create({
          data: {
            applicationId: payment.applicationId,
            changedById: userId,
            oldStatus,
            newStatus: 'paid',
            comment: 'Все платежи подтверждены',
          },
        });
        this.applicationNotifications.sendStatusChanged(
          paidApp,
          oldStatus,
          'paid',
          'Все платежи подтверждены',
        );
      }
    }

    this.paymentNotifications.sendConfirmed(updated, paidAmount);

    return mapPayment(updated);
  }
}
