import { Module } from '@nestjs/common';

import { ExtensionSettingsModule } from './extension-settings/extension-settings.module';
import { TenantModule } from './tenant/tenant.module';

@Module({
  imports: [ExtensionSettingsModule, TenantModule],
  exports: [ExtensionSettingsModule, TenantModule],
})
export class OrganizationModule {}
