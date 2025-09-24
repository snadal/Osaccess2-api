import { Module } from '@nestjs/common';
import { GetOSAdminTenantBySubdomainController } from './queries/get-osadmin-tenant-by-subdomain/get-osadmin-tenant-by-subdomain.controller';
import { GetOSAdminTenantBySubdomainUseCase } from './queries/get-osadmin-tenant-by-subdomain/get-osadmin-tenant-by-subdomain.use-case';

@Module({
  imports: [],
  controllers: [GetOSAdminTenantBySubdomainController],
  providers: [GetOSAdminTenantBySubdomainUseCase],
  exports: [GetOSAdminTenantBySubdomainUseCase],
})
export class OSAdminTenantModule {}
