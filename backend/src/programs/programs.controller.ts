import { Controller, Get } from '@nestjs/common';
import { Roles } from '../common/decorators/roles.decorator';
import { ProgramsService } from './programs.service';

@Controller()
export class ProgramsController {
  constructor(private service: ProgramsService) {}

  @Get('programs')
  findAll() {
    return this.service.findAll();
  }

  @Get('document-types')
  documentTypes() {
    return this.service.findDocumentTypes();
  }

  @Get('roles')
  @Roles('admin')
  roles() {
    return this.service.findRoles();
  }
}
