// import { Controller, Get, Param, Query, Version } from '@nestjs/common';
// import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
// import { GetOSAdminTenantBySubdomainDto } from 'src/modules/repository/osadmin/tenant/use-cases/get-osadmin-tenant-by-subdomain/get-osadmin-tenant-by-subdomain.dto';
// import { GetOSAdminTenantBySubdomainUseCase } from 'src/modules/repository/osadmin/tenant/use-cases/get-osadmin-tenant-by-subdomain/get-osadmin-tenant-by-subdomain.use-case';
// import { Roles } from 'src/shared/auth/decorators/roles.decorator';
// import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

// @SwaggerDecorator('Repository - OSAdmin - Tenant')
// @Controller()
// export class GetOSAdminTenantBySubdomainController {
//   constructor(
//     private readonly getOSAdminTenantBySubdomainUseCase: GetOSAdminTenantBySubdomainUseCase,
//   ) {}

//   @Roles(USER_ENTITY_ROLE_ENUM.ANY)
//   @Version('1')
//   @Get('repository/osadmin/tenant/subdomain/:subdomain')
//   async getTenant(
//     @Param('subdomain') subdomain: string,
//     @Query() getOSAdminTenantBySubdomainDto: GetOSAdminTenantBySubdomainDto,
//   ): Promise<any> {
//     getOSAdminTenantBySubdomainDto.subdomain = subdomain;
//     return this.getOSAdminTenantBySubdomainUseCase.execute(
//       getOSAdminTenantBySubdomainDto,
//     );
//   }
// }
