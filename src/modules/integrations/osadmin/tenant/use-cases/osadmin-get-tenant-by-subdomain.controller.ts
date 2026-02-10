import { Controller, Get, Param, Query, Version } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { Roles } from 'src/shared/auth/decorators';
import { SwaggerDecorator } from 'src/shared/common/decorators';

import { OSAdminGetTenantBySubdomainUseCase } from './osadmin-get-tenant-by-subdomain..use-case';
import { OSAdminGetTenantBySubdomainDto } from './osadmin-get-tenant-by-subdomain.dto';

@SwaggerDecorator('Repository - OSAdmin - Tenant')
@Controller()
export class OSAdminGetTenantBySubdomainController {
  constructor(
    private readonly osadminGetTenantBySubdomainUseCase: OSAdminGetTenantBySubdomainUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Version('1')
  @Get('integrations/osadmin/tenant/subdomain/:subdomain')
  async getTenantBySubdomain(
    @Param('subdomain') subdomain: string,
    @Query() osadminGetTenantBySubdomainDto: OSAdminGetTenantBySubdomainDto,
  ): Promise<any> {
    osadminGetTenantBySubdomainDto.subdomain = subdomain;
    return this.osadminGetTenantBySubdomainUseCase.execute(
      osadminGetTenantBySubdomainDto,
    );
  }
}
