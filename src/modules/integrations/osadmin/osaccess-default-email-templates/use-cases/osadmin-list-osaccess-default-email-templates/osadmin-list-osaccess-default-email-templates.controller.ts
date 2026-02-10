import { Controller, Get, Version } from '@nestjs/common';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import { OSAdminListOsaccessDefaultEmailTemplatesUseCase } from './osadmin-list-osaccess-default-email-templates.use-case';

@SwaggerDecorator('Repository - Email Template - List Default Email Templates')
@Controller()
export class OSAdminListOsaccessDefaultEmailTemplatesController {
  constructor(
    private readonly osadminListOsaccessDefaultEmailTemplatesUseCase: OSAdminListOsaccessDefaultEmailTemplatesUseCase,
  ) {}
  @Version('1')
  @Get('osaccess-default-email-templates')
  async listDefaultEmailTemplates(): Promise<any> {
    return this.osadminListOsaccessDefaultEmailTemplatesUseCase.execute();
  }
}
