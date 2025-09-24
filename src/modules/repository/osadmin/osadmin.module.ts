import { Module } from '@nestjs/common';
import { OSAdminTenantModule } from './tenant/osadmin-tenant.module';

@Module({
  imports: [OSAdminTenantModule],
  controllers: [],
  providers: [],
  exports: [OSAdminTenantModule],
})
export class OSAdminModule {}
