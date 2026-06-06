import { Global, Module } from '@nestjs/common';
import { ApplicationNotificationsService } from './application-notifications.service';
import { DocumentNotificationsService } from './document-notifications.service';
import { NotificationLogService } from './notification-log.service';
import { PaymentNotificationsService } from './payment-notifications.service';
import { MailService } from './mail.service';

@Global()
@Module({
  providers: [
    MailService,
    NotificationLogService,
    ApplicationNotificationsService,
    DocumentNotificationsService,
    PaymentNotificationsService,
  ],
  exports: [
    MailService,
    NotificationLogService,
    ApplicationNotificationsService,
    DocumentNotificationsService,
    PaymentNotificationsService,
  ],
})
export class MailModule {}
