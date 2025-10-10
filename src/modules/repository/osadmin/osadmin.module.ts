import { Module } from '@nestjs/common';
import { OSAdminTenantModule } from 'src/modules/repository/osadmin/tenant/osadmin-tenant.module';

@Module({
  imports: [OSAdminTenantModule],
  controllers: [],
  providers: [],
  exports: [OSAdminTenantModule],
})
export class OSAdminModule {}
