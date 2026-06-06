import { Module } from '@nestjs/common';
import { ApplicationsController } from './applications.controller';
import { ApplicationsService } from './applications.service';
import { RequiredDocumentsService } from './required-documents.service';

@Module({
  controllers: [ApplicationsController],
  providers: [ApplicationsService, RequiredDocumentsService],
  exports: [RequiredDocumentsService],
})
export class ApplicationsModule {}
