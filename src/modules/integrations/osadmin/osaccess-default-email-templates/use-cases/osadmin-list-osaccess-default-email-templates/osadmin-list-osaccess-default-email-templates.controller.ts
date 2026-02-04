

import { Controller, Get, Version } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { OSAdminListOsaccessDefaultEmailTemplatesUseCase } from './osadmin-list-osaccess-default-email-templates.use-case';

@SwaggerDecorator('Repository - Email Template - List Default Email Templates')
@Controller()
export class OSAdminListOsaccessDefaultEmailTemplatesController {
    constructor(
        private readonly osadminListOsaccessDefaultEmailTemplatesUseCase: OSAdminListOsaccessDefaultEmailTemplatesUseCase,
    ) { }

    @Roles(USER_ENTITY_ROLE_ENUM.ANY)
    @Version('1')
    @Get('osaccess-default-email-templates')
    async listDefaultEmailTemplates(
    ): Promise<any> {
        return this.osadminListOsaccessDefaultEmailTemplatesUseCase.execute(
        );
    }
}
