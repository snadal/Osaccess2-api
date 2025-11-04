import { Controller, Get, Param, Query } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';
import { GetOSAdminTenantBySubdomainDto } from 'src/modules/repository/osadmin/tenant/queries/get-osadmin-tenant-by-subdomain/get-osadmin-tenant-by-subdomain.dto';
import { GetOSAdminTenantBySubdomainUseCase } from 'src/modules/repository/osadmin/tenant/queries/get-osadmin-tenant-by-subdomain/get-osadmin-tenant-by-subdomain.use-case';

@SwaggerDecorator('Repository - OSAdmin - Tenant')
@Controller()
export class GetOSAdminTenantBySubdomainController {
  constructor(
    private readonly getOSAdminTenantBySubdomainUseCase: GetOSAdminTenantBySubdomainUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('v1/repository/osadmin/tenant/subdomain/:subdomain')
  async getTenant(
    @Param('subdomain') subdomain: string,
    @Query() getOSAdminTenantBySubdomainDto: GetOSAdminTenantBySubdomainDto,
  ): Promise<any> {
    getOSAdminTenantBySubdomainDto.subdomain = subdomain;
    return this.getOSAdminTenantBySubdomainUseCase.execute(
      getOSAdminTenantBySubdomainDto,
    );
  }
}
