import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { mapApplicant } from '../common/utils/mappers';
import {
  normalizeFieldStatuses,
  PersonalFieldKey,
} from '../common/utils/field-statuses.util';
import { CreateApplicantDto } from './dto/create-applicant.dto';
import { UpdateFieldVerificationDto } from './dto/update-field-verification.dto';

@Injectable()
export class ApplicantsService {
  constructor(private prisma: PrismaService) {}

  async findAll(search?: string) {
    const list = await this.prisma.applicant.findMany({
      include: {
        _count: { select: { applications: true } },
        documents: { select: { status: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
    let filtered = list;
    if (search) {
      const q = search.toLowerCase();
      filtered = list.filter(
        (a) =>
          a.fullName.toLowerCase().includes(q) ||
          a.email.toLowerCase().includes(q) ||
          a.phone.includes(q),
      );
    }
    return filtered.map((a) => mapApplicant(a, a.documents));
  }

  async findOne(id: number) {
    const a = await this.prisma.applicant.findUnique({
      where: { id },
      include: {
        _count: { select: { applications: true } },
        documents: { select: { status: true } },
      },
    });
    if (!a) throw new NotFoundException('Абитуриент не найден');
    return mapApplicant(a, a.documents);
  }

  async getSummary(id: number) {
    const applicant = await this.prisma.applicant.findUnique({ where: { id } });
    if (!applicant) throw new NotFoundException('Абитуриент не найден');

    const [applicationsCount, documentsCount, paymentsCount, lastHistory] =
      await Promise.all([
        this.prisma.application.count({ where: { applicantId: id } }),
        this.prisma.document.count({ where: { applicantId: id } }),
        this.prisma.payment.count({
          where: { application: { applicantId: id } },
        }),
        this.prisma.applicationStatusHistory.findFirst({
          where: { application: { applicantId: id } },
          orderBy: { changedAt: 'desc' },
          include: { changedBy: true },
        }),
      ]);

    return {
      applicationsCount,
      documentsCount,
      paymentsCount,
      lastChange: lastHistory
        ? {
            at: lastHistory.changedAt.toISOString(),
            by: lastHistory.changedBy?.fullName ?? 'Система',
          }
        : null,
    };
  }

  async create(dto: CreateApplicantDto) {
    const a = await this.prisma.applicant.create({
      data: {
        fullName: dto.fullName,
        birthDate: new Date(dto.birthDate),
        gender: dto.gender,
        citizenship: dto.citizenship,
        snils: dto.snils,
        phone: dto.phone,
        email: dto.email,
        passportSeries: dto.passportSeries,
        passportNumber: dto.passportNumber,
        passportIssueDate: dto.passportIssueDate
          ? new Date(dto.passportIssueDate)
          : undefined,
        passportIssuedBy: dto.passportIssuedBy,
        passportDepartmentCode: dto.passportDepartmentCode,
        registrationAddress: dto.registrationAddress,
        educationLevel: dto.educationLevel,
        educationInstitution: dto.educationInstitution,
        graduationYear: dto.graduationYear,
        schoolGrades: dto.schoolGrades ?? [],
        egeResults: dto.egeResults ?? [],
        dataProcessingConsent: dto.dataProcessingConsent ?? false,
        consentSignedAt: dto.dataProcessingConsent ? new Date() : undefined,
      },
      include: {
        _count: { select: { applications: true } },
        documents: { select: { status: true } },
      },
    });
    return mapApplicant(a, a.documents);
  }

  async update(id: number, dto: Partial<CreateApplicantDto>) {
    await this.findOne(id);
    const a = await this.prisma.applicant.update({
      where: { id },
      data: {
        ...dto,
        birthDate: dto.birthDate ? new Date(dto.birthDate) : undefined,
        passportIssueDate: dto.passportIssueDate
          ? new Date(dto.passportIssueDate)
          : undefined,
        schoolGrades: dto.schoolGrades,
        egeResults: dto.egeResults,
        dataProcessingConsent: dto.dataProcessingConsent,
        consentSignedAt:
          dto.dataProcessingConsent === true
            ? new Date()
            : dto.dataProcessingConsent === false
              ? null
              : undefined,
      },
      include: {
        _count: { select: { applications: true } },
        documents: { select: { status: true } },
      },
    });
    return mapApplicant(a, a.documents);
  }

  async updateFieldVerification(id: number, dto: UpdateFieldVerificationDto) {
    const current = await this.prisma.applicant.findUnique({
      where: { id },
      include: {
        _count: { select: { applications: true } },
        documents: { select: { status: true } },
      },
    });
    if (!current) throw new NotFoundException('Абитуриент не найден');

    const fieldStatuses = normalizeFieldStatuses(current.fieldStatuses);
    const prev = fieldStatuses[dto.fieldKey as PersonalFieldKey];
    fieldStatuses[dto.fieldKey as PersonalFieldKey] = {
      status: dto.status ?? prev.status,
      comment: dto.comment ?? prev.comment,
    };

    const data: Record<string, unknown> = {
      fieldStatuses: fieldStatuses as object,
    };

    if (dto.value !== undefined) {
      const key = dto.fieldKey as PersonalFieldKey;
      if (key === 'birthDate' || key === 'passportIssueDate') {
        data[key] = dto.value ? new Date(dto.value) : null;
      } else if (key === 'graduationYear') {
        data.graduationYear = dto.value ? Number(dto.value) : null;
      } else {
        data[key] = dto.value || null;
      }
    }

    const updated = await this.prisma.applicant.update({
      where: { id },
      data,
      include: {
        _count: { select: { applications: true } },
        documents: { select: { status: true } },
      },
    });

    return mapApplicant(updated, updated.documents);
  }
}
