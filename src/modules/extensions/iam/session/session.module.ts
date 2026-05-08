import { Module } from '@nestjs/common';
import { UsersModule } from 'src/modules/core/iam/users/users.module';
import { ExtensionSettingsModule } from 'src/modules/core/organization/extension-settings/extension-settings.module';
import { TenantModule } from 'src/modules/core/organization/tenant/tenant.module';

import { GetSessionController } from './use-cases/get-session/get-session.controller';
import { GetSessionUseCase } from './use-cases/get-session/get-session.use-case';

@Module({
  imports: [TenantModule, UsersModule, ExtensionSettingsModule],
  controllers: [GetSessionController],
  providers: [GetSessionUseCase],
  exports: [GetSessionUseCase],
})
export class SessionModule {}
