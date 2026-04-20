import { Module } from '@nestjs/common';
import { AccessCredentialsModule } from 'src/modules/core/access/access-credentials/access-credentials.module';
import { AccessPoliciesModule } from 'src/modules/core/access/access-policies/access-policies.module';
import { AccessProfilesModule } from 'src/modules/core/access/access-profiles/access-profiles.module';
import { UsersModule } from 'src/modules/core/iam/users/users.module';
import { ConsoleLoggerModule } from 'src/shared/logging/console-logger/console-logger.module';

import { StaffManagementCreateUserController } from './use-cases/staff-management-create-user/staff-management-create-user.controller';
import { StaffManagementCreateUserUseCase } from './use-cases/staff-management-create-user/staff-management-create-user.use-case';
import { StaffManagementDeleteUserController } from './use-cases/staff-management-delete-user/staff-management-delete-user.controller';
import { StaffManagementDeleteUserUseCase } from './use-cases/staff-management-delete-user/staff-management-delete-user.use-case';
import { StaffManagementGenerateUserAccessCredentialsController } from './use-cases/staff-management-generate-user-access-credentials/staff-management-generate-user-access-credentials.controller';
import { StaffManagementGenerateUserAccessCredentialsUseCase } from './use-cases/staff-management-generate-user-access-credentials/staff-management-generate-user-access-credentials.use-case';
import { StaffManagementGetUserController } from './use-cases/staff-management-get-user/staff-management-get-user.controller';
import { StaffManagementGetUserUseCase } from './use-cases/staff-management-get-user/staff-management-get-user.use-case';
import { StaffManagementListUsersController } from './use-cases/staff-management-list-users/staff-management-list-users.controller';
import { StaffManagementListUsersUseCase } from './use-cases/staff-management-list-users/staff-management-list-users.use-case';
import { StaffManagementUpdateUserController } from './use-cases/staff-management-update-user/staff-management-update-user.controller';
import { StaffManagementUpdateUserUseCase } from './use-cases/staff-management-update-user/staff-management-update-user.use-case';

@Module({
  imports: [
    UsersModule,
    AccessPoliciesModule,
    AccessCredentialsModule,
    AccessProfilesModule,
    ConsoleLoggerModule,
  ],
  controllers: [
    StaffManagementGenerateUserAccessCredentialsController,
    StaffManagementGetUserController,
    StaffManagementListUsersController,
    StaffManagementCreateUserController,
    StaffManagementUpdateUserController,
    StaffManagementDeleteUserController,
  ],
  providers: [
    StaffManagementGenerateUserAccessCredentialsUseCase,
    StaffManagementGetUserUseCase,
    StaffManagementListUsersUseCase,
    StaffManagementCreateUserUseCase,
    StaffManagementUpdateUserUseCase,
    StaffManagementDeleteUserUseCase,
  ],
  exports: [
    StaffManagementGenerateUserAccessCredentialsUseCase,
    StaffManagementGetUserUseCase,
    StaffManagementListUsersUseCase,
    StaffManagementCreateUserUseCase,
    StaffManagementUpdateUserUseCase,
    StaffManagementDeleteUserUseCase,
  ],
})
export class StaffManagementUsersModule {}
