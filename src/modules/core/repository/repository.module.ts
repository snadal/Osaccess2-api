import { Module, forwardRef } from '@nestjs/common';
import { RepositoryService } from './repository.service';
import { OSAdminTenantModule } from 'src/modules/services/osadmin/tenant/osadmin-tenant.module';

@Module({
  imports: [forwardRef(() => OSAdminTenantModule)],
  controllers: [],
  providers: [RepositoryService],
  exports: [RepositoryService],
})
export class RepositoryModule {}
