import { Module } from '@nestjs/common';
import { RepositoryService } from 'src/modules/repository/repository.service';

import { OSAdminIntegrationsModule } from '../integrations/osadmin/osadmin-integrations.module';
// import { OSAdminRepositoryModule } from './osadmin/osadmin-repository.module';

@Module({
  imports: [OSAdminIntegrationsModule], // OSAdminRepositoryModule is commented out
  controllers: [],
  providers: [RepositoryService],
  exports: [RepositoryService],
})
export class RepositoryModule {}
