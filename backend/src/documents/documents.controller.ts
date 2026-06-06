import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  Req,
  Res,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import type { Response } from 'express';
import * as fs from 'fs';
import { Roles } from '../common/decorators/roles.decorator';
import { DocumentsService } from './documents.service';

@Controller()
export class DocumentsController {
  constructor(private service: DocumentsService) {}

  @Get('documents')
  findAll(
    @Query('status') status?: string,
    @Query('applicantId') applicantId?: string,
  ) {
    return this.service.findAll({
      status,
      applicantId: applicantId ? Number(applicantId) : undefined,
    });
  }

  @Get('applications/:applicationId/documents')
  byApplication(@Param('applicationId', ParseIntPipe) applicationId: number) {
    return this.service.findByApplication(applicationId);
  }

  @Get('documents/:id/file')
  async download(@Param('id', ParseIntPipe) id: number, @Res() res: Response) {
    const { filePath, fileName, mimeType } = await this.service.getFileInfo(id);
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ message: 'Файл не найден' });
    }
    const encoded = encodeURIComponent(fileName);
    res.setHeader('Content-Type', mimeType);
    res.setHeader(
      'Content-Disposition',
      `inline; filename="${encoded}"; filename*=UTF-8''${encoded}`,
    );
    return res.sendFile(filePath);
  }

  @Roles('operator', 'manager', 'admin')
  @Post('documents/upload')
  @UseInterceptors(FileInterceptor('file'))
  upload(
    @Body('applicantId') applicantId: string,
    @Body('documentTypeId') documentTypeId: string,
    @UploadedFile() file: Express.Multer.File,
  ) {
    if (!file) throw new BadRequestException('Файл не передан');
    return this.service.upload(
      Number(applicantId),
      Number(documentTypeId),
      file,
    );
  }

  @Roles('operator', 'manager', 'admin')
  @Patch('documents/:id/status')
  updateStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: { status: string; comment?: string },
    @Req() req: { user: { id: number } },
  ) {
    return this.service.updateStatus(id, body.status, body.comment, req.user.id);
  }
}
