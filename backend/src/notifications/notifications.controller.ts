import { Controller, Get, Query } from '@nestjs/common';
import { Roles } from '../common/decorators/roles.decorator';
import { NotificationsService } from './notifications.service';

@Controller('notifications')
export class NotificationsController {
  constructor(private service: NotificationsService) {}

  @Roles('operator', 'manager', 'admin')
  @Get()
  findAll(
    @Query('applicantId') applicantId?: string,
    @Query('applicationId') applicationId?: string,
  ) {
    return this.service.findAll({
      applicantId: applicantId ? Number(applicantId) : undefined,
      applicationId: applicationId ? Number(applicationId) : undefined,
    });
  }
}
