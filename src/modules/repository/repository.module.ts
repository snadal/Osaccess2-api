import { Module } from '@nestjs/common';
import { OSAdminTenantModule } from 'src/modules/repository/osadmin/tenant/osadmin-tenant.module';
import { RepositoryService } from 'src/modules/repository/repository.service';

@Module({
  imports: [OSAdminTenantModule],
  controllers: [],
  providers: [RepositoryService],
  exports: [RepositoryService],
})
export class RepositoryModule {}
