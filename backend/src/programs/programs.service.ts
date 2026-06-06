import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { mapProgram } from '../common/utils/mappers';

@Injectable()
export class ProgramsService {
  constructor(private prisma: PrismaService) {}

  findAll() {
    return this.prisma.program
      .findMany({ orderBy: { code: 'asc' } })
      .then((list) => list.map(mapProgram));
  }

  findDocumentTypes() {
    return this.prisma.documentType.findMany({ orderBy: { id: 'asc' } });
  }

  findRoles() {
    return this.prisma.role.findMany({ orderBy: { id: 'asc' } });
  }
}
