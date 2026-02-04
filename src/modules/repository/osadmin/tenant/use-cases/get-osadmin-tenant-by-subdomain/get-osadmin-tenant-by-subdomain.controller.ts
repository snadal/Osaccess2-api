import { Controller, Get, Param, Query } from '@nestjs/common';
import { GetOSAdminTenantBySubdomainDto } from 'src/modules/repository/osadmin/tenant/use-cases/get-osadmin-tenant-by-subdomain/get-osadmin-tenant-by-subdomain.dto';
import { GetOSAdminTenantBySubdomainUseCase } from 'src/modules/repository/osadmin/tenant/use-cases/get-osadmin-tenant-by-subdomain/get-osadmin-tenant-by-subdomain.use-case';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

@SwaggerDecorator('Repository - OSAdmin - Tenant')
@Controller()
export class GetOSAdminTenantBySubdomainController {
  constructor(
    private readonly getOSAdminTenantBySubdomainUseCase: GetOSAdminTenantBySubdomainUseCase,
  ) {}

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
