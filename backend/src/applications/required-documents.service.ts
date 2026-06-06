import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  buildRequiredDocumentsCheck,
  RequiredDocumentsCheck,
} from '../common/utils/required-documents.util';

@Injectable()
export class RequiredDocumentsService {
  constructor(private prisma: PrismaService) {}

  async check(applicantId: number, programId: number): Promise<RequiredDocumentsCheck> {
    const [program, applicant, required, documents] = await Promise.all([
      this.prisma.program.findUnique({ where: { id: programId } }),
      this.prisma.applicant.findUnique({ where: { id: applicantId } }),
      this.prisma.programRequiredDocument.findMany({
        where: { programId },
        include: { documentType: true },
        orderBy: { documentTypeId: 'asc' },
      }),
      this.prisma.document.findMany({
        where: { applicantId },
        orderBy: { uploadedAt: 'desc' },
      }),
    ]);

    if (!program) throw new NotFoundException('Программа не найдена');
    if (!applicant) throw new NotFoundException('Абитуриент не найден');

    return buildRequiredDocumentsCheck(program, required, documents);
  }
}
