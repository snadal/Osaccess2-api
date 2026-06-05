import { Module } from '@nestjs/common';
import { RolesModule } from 'src/modules/core/iam/roles/roles.module';
import { UpdateUserLastActivityUseCase } from 'src/modules/core/iam/users/use-cases/update-user-last-activity/update-user-last-activity.use-case';
import { UsersModule } from 'src/modules/core/iam/users/users.module';
import { SettingsModule } from 'src/modules/core/organization/settings/settings.module';
import { TenantModule } from 'src/modules/core/organization/tenant/tenant.module';
import { RepositoryModule } from 'src/modules/repository/repository.module';
import { ConsoleLoggerModule } from 'src/shared/logging/console-logger/console-logger.module';

import { GetSessionController } from './use-cases/get-session/get-session.controller';
import { GetSessionUseCase } from './use-cases/get-session/get-session.use-case';

@Module({
  imports: [
    TenantModule,
    UsersModule,
    RolesModule,
    SettingsModule,
    RepositoryModule,
    ConsoleLoggerModule,
  ],
  controllers: [GetSessionController],
  providers: [UpdateUserLastActivityUseCase, GetSessionUseCase],
  exports: [UpdateUserLastActivityUseCase, GetSessionUseCase],
})
export class SessionExtensionModule {}
