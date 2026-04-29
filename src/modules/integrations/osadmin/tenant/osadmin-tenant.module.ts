import { Module } from '@nestjs/common';

import { OSAdminGetTenantBySubdomainUseCase } from './use-cases/osadmin-get-tenant-by-subdomain..use-case';
// import { OSAdminGetTenantBySubdomainController } from './use-cases/osadmin-get-tenant-by-subdomain.controller';

@Module({
  imports: [],
  // controllers: [OSAdminGetTenantBySubdomainController],
  controllers: [],
  providers: [OSAdminGetTenantBySubdomainUseCase],
  exports: [OSAdminGetTenantBySubdomainUseCase],
})
export class OSAdminTenantModule {}
