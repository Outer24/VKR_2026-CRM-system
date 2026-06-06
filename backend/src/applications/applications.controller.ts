import {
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
} from '@nestjs/common';
import type { Response } from 'express';
import { Roles } from '../common/decorators/roles.decorator';
import { ApplicationsService } from './applications.service';
import { CreateApplicationDto } from './dto/create-application.dto';
import { UpdateApplicationStatusDto } from './dto/update-status.dto';

@Controller('applications')
export class ApplicationsController {
  constructor(private service: ApplicationsService) {}

  @Get()
  findAll(
    @Query('status') status?: string,
    @Query('applicantId') applicantId?: string,
  ) {
    return this.service.findAll({
      status,
      applicantId: applicantId ? Number(applicantId) : undefined,
    });
  }

  @Get(':id/history')
  history(@Param('id', ParseIntPipe) id: number) {
    return this.service.getHistory(id);
  }

  @Get(':id/pdf')
  async pdf(
    @Param('id', ParseIntPipe) id: number,
    @Query('format') format: string | undefined,
    @Res() res: Response,
  ) {
    const filename = `zayavlenie-${id}.pdf`;

    if (format === 'html') {
      const html = await this.service.getPdfHtml(id);
      res.type('text/html; charset=utf-8').send(html);
      return;
    }

    const buffer = await this.service.getPdfBuffer(id);
    res
      .type('application/pdf')
      .header('Content-Disposition', `inline; filename="${filename}"`)
      .send(buffer);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }

  @Roles('manager', 'admin')
  @Post()
  create(
    @Body() dto: CreateApplicationDto,
    @Req() req: { user: { id: number } },
  ) {
    return this.service.create(dto, req.user.id);
  }

  @Roles('manager', 'admin')
  @Patch(':id/status')
  updateStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateApplicationStatusDto,
    @Req() req: { user: { id: number } },
  ) {
    return this.service.updateStatus(id, dto, req.user.id);
  }
}
