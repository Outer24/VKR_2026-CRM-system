import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class NotificationsService {
  constructor(private prisma: PrismaService) {}

  async findAll(params: { applicantId?: number; applicationId?: number }) {
    const list = await this.prisma.notification.findMany({
      where: {
        applicantId: params.applicantId,
        applicationId: params.applicationId,
      },
      include: {
        applicant: { select: { fullName: true } },
        application: { select: { id: true, program: { select: { name: true } } } },
      },
      orderBy: { id: 'desc' },
      take: 200,
    });

    return list.map((n) => ({
      id: n.id,
      applicationId: n.applicationId,
      applicantId: n.applicantId,
      applicantName: n.applicant.fullName,
      programName: n.application.program.name,
      type: n.type,
      email: n.email,
      subject: n.subject,
      status: n.status,
      sentAt: n.sentAt?.toISOString() ?? null,
      messagePreview: n.message.length > 160 ? `${n.message.slice(0, 160)}…` : n.message,
    }));
  }
}
