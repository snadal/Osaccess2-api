import { Module } from '@nestjs/common';
import { DatabaseModule } from 'src/database/database.module';
import { RepositoryService } from 'src/modules/repository/repository.service';

import { OSAdminIntegrationsModule } from '../integrations/osadmin/osadmin-integrations.module';
import { TenantDataSourceRegistry } from './tenant-datasource-registry.service';

@Module({
  imports: [OSAdminIntegrationsModule, DatabaseModule],
  controllers: [],
  providers: [TenantDataSourceRegistry, RepositoryService],
  exports: [RepositoryService, TenantDataSourceRegistry],
})
export class RepositoryModule {}
