import { Module } from '@nestjs/common';
import { RepositoryService } from 'src/modules/repository/repository.service';

import { OSAdminIntegrationsModule } from '../integrations/osadmin/osadmin-integrations.module';
import { TenantDataSourceRegistry } from './tenant-datasource-registry.service';
import { TenantMigrationService } from './tenant-migration.service';

@Module({
  imports: [OSAdminIntegrationsModule],
  controllers: [],
  providers: [
    TenantDataSourceRegistry,
    TenantMigrationService,
    RepositoryService,
  ],
  exports: [
    RepositoryService,
    TenantDataSourceRegistry,
    TenantMigrationService,
  ],
})
export class RepositoryModule {}
