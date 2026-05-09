import { Module } from '@nestjs/common';
import { AccessCredentialsModule } from 'src/modules/core/access/access-credentials/access-credentials.module';
import { AccessPoliciesModule } from 'src/modules/core/access/access-policies/access-policies.module';
import { AccessProfilesModule } from 'src/modules/core/access/access-profiles/access-profiles.module';
import { UsersModule } from 'src/modules/core/iam/users/users.module';
import { ConsoleLoggerModule } from 'src/shared/logging/console-logger/console-logger.module';

import { StaffCreateUserController } from './use-cases/staff-create-user/staff-create-user.controller';
import { StaffCreateUserUseCase } from './use-cases/staff-create-user/staff-create-user.use-case';
import { StaffDeleteUserController } from './use-cases/staff-delete-user/staff-delete-user.controller';
import { StaffDeleteUserUseCase } from './use-cases/staff-delete-user/staff-delete-user.use-case';
import { StaffGenerateUserAccessCredentialsController } from './use-cases/staff-generate-user-access-credentials/staff-generate-user-access-credentials.controller';
import { StaffGenerateUserAccessCredentialsUseCase } from './use-cases/staff-generate-user-access-credentials/staff-generate-user-access-credentials.use-case';
import { StaffGetUserController } from './use-cases/staff-get-user/staff-get-user.controller';
import { StaffGetUserUseCase } from './use-cases/staff-get-user/staff-get-user.use-case';
import { StaffListUsersController } from './use-cases/staff-list-users/staff-list-users.controller';
import { StaffListUsersUseCase } from './use-cases/staff-list-users/staff-list-users.use-case';
import { StaffUpdateUserController } from './use-cases/staff-update-user/staff-update-user.controller';
import { StaffUpdateUserUseCase } from './use-cases/staff-update-user/staff-update-user.use-case';

@Module({
  imports: [
    UsersModule,
    AccessPoliciesModule,
    AccessCredentialsModule,
    AccessProfilesModule,
    ConsoleLoggerModule,
  ],
  controllers: [
    StaffGenerateUserAccessCredentialsController,
    StaffGetUserController,
    StaffListUsersController,
    StaffCreateUserController,
    StaffUpdateUserController,
    StaffDeleteUserController,
  ],
  providers: [
    StaffGenerateUserAccessCredentialsUseCase,
    StaffGetUserUseCase,
    StaffListUsersUseCase,
    StaffCreateUserUseCase,
    StaffUpdateUserUseCase,
    StaffDeleteUserUseCase,
  ],
  exports: [
    StaffGenerateUserAccessCredentialsUseCase,
    StaffGetUserUseCase,
    StaffListUsersUseCase,
    StaffCreateUserUseCase,
    StaffUpdateUserUseCase,
    StaffDeleteUserUseCase,
  ],
})
export class StaffUsersModule {}
