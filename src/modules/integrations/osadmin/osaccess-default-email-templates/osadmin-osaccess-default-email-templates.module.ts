import { Module } from '@nestjs/common';

// import { TenantOsadminRepositoryModule } from 'src/modules/repository/osadmin/tenant/tenant-osadmin-repository.module';
// import { OSAdminListOsaccessDefaultEmailTemplatesController } from './use-cases/osadmin-list-osaccess-default-email-templates/osadmin-list-osaccess-default-email-templates.controller';
import { OSAdminListOsaccessDefaultEmailTemplatesUseCase } from './use-cases/osadmin-list-osaccess-default-email-templates/osadmin-list-osaccess-default-email-templates.use-case';

@Module({
  imports: [],
  // controllers: [OSAdminListOsaccessDefaultEmailTemplatesController],
  controllers: [],
  providers: [OSAdminListOsaccessDefaultEmailTemplatesUseCase],
  exports: [OSAdminListOsaccessDefaultEmailTemplatesUseCase],
})
export class OSAdminOsaccessDefaultEmailTemplatesModule {}
