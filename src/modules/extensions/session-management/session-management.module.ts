import { Module } from '@nestjs/common';
import { UsersModule } from 'src/modules/core/iam/users/users.module';
import { SettingsModule } from 'src/modules/core/organization/settings/settings.module';
import { TenantModule } from 'src/modules/core/organization/tenant/tenant.module';

import { SessionManagementGetSessionController } from './use-cases/session-management-get-session/session-management-get-session.controller';
import { SessionManagementGetSessionUseCase } from './use-cases/session-management-get-session/session-management-get-session.use-case';

@Module({
  imports: [TenantModule, UsersModule, SettingsModule],
  controllers: [SessionManagementGetSessionController],
  providers: [SessionManagementGetSessionUseCase],
  exports: [SessionManagementGetSessionUseCase],
})
export class SessionManagementModule {}
