import { Module } from '@nestjs/common';
import { MethodsModule } from 'src/modules/core/methods/methods.module';
import { PermissionsModule } from 'src/modules/core/permissions/permissions.module';
import { ProfilesModule } from 'src/modules/core/profiles/profiles.module';
import { UsersModule } from 'src/modules/core/users/users.module';
import { ConsoleLoggerModule } from 'src/shared/logging/console-logger/console-logger.module';

import { StaffManagementCreateUserController } from './use-cases/staff-management-create-user/staff-management-create-user.controller';
import { StaffManagementCreateUserUseCase } from './use-cases/staff-management-create-user/staff-management-create-user.use-case';
import { StaffManagementDeleteUserController } from './use-cases/staff-management-delete-user/staff-management-delete-user.controller';
import { StaffManagementDeleteUserUseCase } from './use-cases/staff-management-delete-user/staff-management-delete-user.use-case';
import { StaffManagementGenerateUserCredentialsController } from './use-cases/staff-management-generate-user-credentials/staff-management-generate-user-credentials.controller';
import { StaffManagementGenerateUserCredentialsUseCase } from './use-cases/staff-management-generate-user-credentials/staff-management-generate-user-credentials.use-case';
import { StaffManagementGetUserController } from './use-cases/staff-management-get-user/staff-management-get-user.controller';
import { StaffManagementGetUserUseCase } from './use-cases/staff-management-get-user/staff-management-get-user.use-case';
import { StaffManagementListUsersController } from './use-cases/staff-management-list-users/staff-management-list-users.controller';
import { StaffManagementListUsersUseCase } from './use-cases/staff-management-list-users/staff-management-list-users.use-case';
import { StaffManagementUpdateUserController } from './use-cases/staff-management-update-user/staff-management-update-user.controller';
import { StaffManagementUpdateUserUseCase } from './use-cases/staff-management-update-user/staff-management-update-user.use-case';

@Module({
  imports: [
    UsersModule,
    PermissionsModule,
    MethodsModule,
    ProfilesModule,
    ConsoleLoggerModule,
  ],
  controllers: [
    StaffManagementGenerateUserCredentialsController,
    StaffManagementGetUserController,
    StaffManagementListUsersController,
    StaffManagementCreateUserController,
    StaffManagementUpdateUserController,
    StaffManagementDeleteUserController,
  ],
  providers: [
    StaffManagementGenerateUserCredentialsUseCase,
    StaffManagementGetUserUseCase,
    StaffManagementListUsersUseCase,
    StaffManagementCreateUserUseCase,
    StaffManagementUpdateUserUseCase,
    StaffManagementDeleteUserUseCase,
  ],
  exports: [
    StaffManagementGenerateUserCredentialsUseCase,
    StaffManagementGetUserUseCase,
    StaffManagementListUsersUseCase,
    StaffManagementCreateUserUseCase,
    StaffManagementUpdateUserUseCase,
    StaffManagementDeleteUserUseCase,
  ],
})
export class StaffManagementUsersModule {}
