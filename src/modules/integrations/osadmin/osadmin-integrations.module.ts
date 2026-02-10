import { Module } from '@nestjs/common';

import { OSAdminOsaccessDefaultEmailTemplatesModule } from './osaccess-default-email-templates/osadmin-osaccess-default-email-templates.module';
import { OSAdminTenantModule } from './tenant/osadmin-tenant.module';

@Module({
  imports: [OSAdminOsaccessDefaultEmailTemplatesModule, OSAdminTenantModule],
  controllers: [],
  providers: [],
  exports: [OSAdminOsaccessDefaultEmailTemplatesModule, OSAdminTenantModule],
})
export class OSAdminIntegrationsModule {}
// export class OSAdminModule  { }
