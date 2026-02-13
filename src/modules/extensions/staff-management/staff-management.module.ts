import { Module } from '@nestjs/common';
import { MethodsModule } from 'src/modules/core/methods/methods.module';
import { PermissionsModule } from 'src/modules/core/permissions/permissions.module';
import { UsersModule } from 'src/modules/core/users/users.module';
import { ConsoleLoggerModule } from 'src/shared/logging/console-logger/console-logger.module';

import { StaffManagementSendCredentialsController } from './use-cases/staff-management-send-credentials/staff-management-send-credentials.controller';
import { StaffManagementSendCredentialsUseCase } from './use-cases/staff-management-send-credentials/staff-management-send-credentials.use-case';

@Module({
  imports: [UsersModule, PermissionsModule, MethodsModule, ConsoleLoggerModule],
  controllers: [StaffManagementSendCredentialsController],
  providers: [StaffManagementSendCredentialsUseCase],
  exports: [StaffManagementSendCredentialsUseCase],
})
export class StaffManagementModule {}
