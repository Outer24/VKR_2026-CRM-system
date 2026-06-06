import { Body, Controller, Get, Param, ParseIntPipe, Patch, Post, Query } from '@nestjs/common';
import { RequiredDocumentsService } from '../applications/required-documents.service';
import { Roles } from '../common/decorators/roles.decorator';
import { ApplicantsService } from './applicants.service';
import { CreateApplicantDto } from './dto/create-applicant.dto';
import { UpdateFieldVerificationDto } from './dto/update-field-verification.dto';

@Controller('applicants')
export class ApplicantsController {
  constructor(
    private service: ApplicantsService,
    private requiredDocuments: RequiredDocumentsService,
  ) {}

  @Get()
  findAll(@Query('search') search?: string) {
    return this.service.findAll(search);
  }

  @Get(':applicantId/programs/:programId/required-documents')
  checkRequiredDocuments(
    @Param('applicantId', ParseIntPipe) applicantId: number,
    @Param('programId', ParseIntPipe) programId: number,
  ) {
    return this.requiredDocuments.check(applicantId, programId);
  }

  @Get(':id/summary')
  summary(@Param('id', ParseIntPipe) id: number) {
    return this.service.getSummary(id);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }

  @Roles('operator', 'manager', 'admin')
  @Post()
  create(@Body() dto: CreateApplicantDto) {
    return this.service.create(dto);
  }

  @Roles('manager', 'admin')
  @Patch(':id/field-verification')
  updateFieldVerification(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateFieldVerificationDto,
  ) {
    return this.service.updateFieldVerification(id, dto);
  }

  @Roles('operator', 'manager', 'admin')
  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: Partial<CreateApplicantDto>,
  ) {
    return this.service.update(id, dto);
  }
}
