import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { mapApplication, mapPayment, formatDate } from '../common/utils/mappers';

@Injectable()
export class ReportsService {
  constructor(private prisma: PrismaService) {}

  async dashboard() {
    const [statusGroups, documentsPending, paymentsAwaiting, recent] =
      await Promise.all([
        this.prisma.application.groupBy({ by: ['status'], _count: true }),
        this.prisma.document.count({
          where: { status: { in: ['unchecked', 'needs_clarification'] } },
        }),
        this.prisma.payment.count({ where: { status: 'awaiting' } }),
        this.prisma.application.findMany({
          take: 10,
          orderBy: { createdAt: 'desc' },
          include: { applicant: true, program: true },
        }),
      ]);

    const applicationsByStatus: Record<string, number> = {
      new: 0,
      on_review: 0,
      needs_clarification: 0,
      approved: 0,
      needs_payment: 0,
      paid: 0,
    };
    statusGroups.forEach((g) => {
      applicationsByStatus[g.status] = g._count;
    });

    return {
      applicationsByStatus,
      documentsPending,
      paymentsAwaiting,
      recentApplications: recent.map(mapApplication),
    };
  }

  async applicationsReport(from?: string, to?: string, status?: string) {
    const list = await this.prisma.application.findMany({
      include: { applicant: true, program: true },
      orderBy: { createdAt: 'desc' },
    });
    return list
      .filter((a) => {
        if (status && a.status !== status) return false;
        const d = formatDate(a.createdAt)!;
        if (from && d < from) return false;
        if (to && d > to) return false;
        return true;
      })
      .map((a) => ({
        id: a.id,
        applicantName: a.applicant.fullName,
        programName: a.program.name,
        status: a.status,
        createdAt: formatDate(a.createdAt),
      }));
  }

  async paymentsReport(from?: string, to?: string, status?: string) {
    const list = await this.prisma.payment.findMany({
      include: { application: { include: { program: true } } },
    });
    return list
      .filter((p) => {
        if (status && p.status !== status) return false;
        if (!p.paymentDate) return !from && !to;
        const d = formatDate(p.paymentDate)!;
        if (from && d < from) return false;
        if (to && d > to) return false;
        return true;
      })
      .map((p) => ({
        id: p.id,
        applicationLabel: p.application.program.name,
        amount: p.totalAmount,
        paidAmount: p.paidAmount,
        status: p.status,
        paymentDate: formatDate(p.paymentDate) ?? '—',
      }));
  }
}
