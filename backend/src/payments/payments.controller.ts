import {
  Body,
  Controller,
  Get,
  Post,
  Query,
  Req,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { Roles } from '../common/decorators/roles.decorator';
import { PaymentsService } from './payments.service';

@Controller('payments')
export class PaymentsController {
  constructor(private service: PaymentsService) {}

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

  @Roles('accountant', 'admin')
  @Post('confirm')
  @UseInterceptors(FileInterceptor('file'))
  confirm(
    @Req() req: { user: { id: number } },
    @UploadedFile() file: Express.Multer.File,
    @Body()
    body: {
      paymentId: string;
      paidAmount: string;
      paymentDate: string;
      comment?: string;
    },
  ) {
    return this.service.confirm(
      Number(body.paymentId),
      Number(body.paidAmount),
      body.paymentDate,
      body.comment,
      file,
      req.user.id,
    );
  }
}
