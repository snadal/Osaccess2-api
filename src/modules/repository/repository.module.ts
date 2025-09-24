import { Module } from '@nestjs/common';
import { RepositoryService } from './repository.service';
import { OSAdminTenantModule } from 'src/modules/repository/osadmin/tenant/osadmin-tenant.module';

@Module({
  imports: [OSAdminTenantModule],
  controllers: [],
  providers: [RepositoryService],
  exports: [RepositoryService],
})
export class RepositoryModule {}
