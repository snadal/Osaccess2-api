import { Module } from '@nestjs/common';
import { OSAdminTenantModule } from './tenant/os-admin-tenant.module';

@Module({
  imports: [OSAdminTenantModule],
  controllers: [],
  providers: [],
  exports: [OSAdminTenantModule],
})
export class OSAdminModule {}
