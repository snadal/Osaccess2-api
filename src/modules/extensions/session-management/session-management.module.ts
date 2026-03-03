import { Module } from '@nestjs/common';
import { ExtensionSettingsModule } from 'src/modules/core/extension-settings/extension-settings.module';
import { TenantModule } from 'src/modules/core/tenant/tenant.module';
import { UsersModule } from 'src/modules/core/users/users.module';

import { SessionManagementGetSessionController } from './use-cases/session-management-get-session/session-management-get-session.controller';
import { SessionManagementGetSessionUseCase } from './use-cases/session-management-get-session/session-management-get-session.use-case';

@Module({
  imports: [TenantModule, UsersModule, ExtensionSettingsModule],
  controllers: [SessionManagementGetSessionController],
  providers: [SessionManagementGetSessionUseCase],
  exports: [SessionManagementGetSessionUseCase],
})
export class SessionManagementModule {}
