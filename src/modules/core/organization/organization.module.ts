import { Module } from '@nestjs/common';

import { SettingsModule } from './settings/settings.module';
import { TenantModule } from './tenant/tenant.module';

@Module({
  imports: [SettingsModule, TenantModule],
  exports: [SettingsModule, TenantModule],
})
export class OrganizationModule {}
