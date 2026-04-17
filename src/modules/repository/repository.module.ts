import { Module } from '@nestjs/common';
import { RepositoryService } from 'src/modules/repository/repository.service';

import { OSAdminIntegrationsModule } from '../integrations/osadmin/osadmin-integrations.module';

import { TenantDataSourceRegistry } from './tenant-datasource-registry.service';

@Module({
  imports: [OSAdminIntegrationsModule],
  controllers: [],
  providers: [TenantDataSourceRegistry, RepositoryService],
  exports: [RepositoryService, TenantDataSourceRegistry],
})
export class RepositoryModule {}
