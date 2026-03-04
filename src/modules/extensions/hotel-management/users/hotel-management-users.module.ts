import { Module } from '@nestjs/common';
import { MethodsModule } from 'src/modules/core/methods/methods.module';
import { PermissionsModule } from 'src/modules/core/permissions/permissions.module';
import { UsersModule } from 'src/modules/core/users/users.module';
import { ConsoleLoggerModule } from 'src/shared/logging/console-logger/console-logger.module';

import { HotelManagementCreateUserController } from './use-cases/hotel-management-create-user/hotel-management-create-user.controller';
import { HotelManagementCreateUserUseCase } from './use-cases/hotel-management-create-user/hotel-management-create-user.use-case';
import { HotelManagementDeleteUserController } from './use-cases/hotel-management-delete-user/hotel-management-delete-user.controller';
import { HotelManagementDeleteUserUseCase } from './use-cases/hotel-management-delete-user/hotel-management-delete-user.use-case';
import { HotelManagementGenerateUserCredentialsController } from './use-cases/hotel-management-generate-user-credentials/hotel-management-generate-user-credentials.controller';
import { HotelManagementGenerateUserCredentialsUseCase } from './use-cases/hotel-management-generate-user-credentials/hotel-management-generate-user-credentials.use-case';
import { HotelManagementGetUserController } from './use-cases/hotel-management-get-user/hotel-management-get-user.controller';
import { HotelManagementGetUserUseCase } from './use-cases/hotel-management-get-user/hotel-management-get-user.use-case';
import { HotelManagementListUsersController } from './use-cases/hotel-management-list-users/hotel-management-list-users.controller';
import { HotelManagementListUsersUseCase } from './use-cases/hotel-management-list-users/hotel-management-list-users.use-case';
import { HotelManagementUpdateUserController } from './use-cases/hotel-management-update-user/hotel-management-update-user.controller';
import { HotelManagementUpdateUserUseCase } from './use-cases/hotel-management-update-user/hotel-management-update-user.use-case';

@Module({
  imports: [UsersModule, PermissionsModule, MethodsModule, ConsoleLoggerModule],
  controllers: [
    HotelManagementGenerateUserCredentialsController,
    HotelManagementGetUserController,
    HotelManagementListUsersController,
    HotelManagementCreateUserController,
    HotelManagementUpdateUserController,
    HotelManagementDeleteUserController,
  ],
  providers: [
    HotelManagementGenerateUserCredentialsUseCase,
    HotelManagementGetUserUseCase,
    HotelManagementListUsersUseCase,
    HotelManagementCreateUserUseCase,
    HotelManagementUpdateUserUseCase,
    HotelManagementDeleteUserUseCase,
  ],
  exports: [
    HotelManagementGenerateUserCredentialsUseCase,
    HotelManagementGetUserUseCase,
    HotelManagementListUsersUseCase,
    HotelManagementCreateUserUseCase,
    HotelManagementUpdateUserUseCase,
    HotelManagementDeleteUserUseCase,
  ],
})
export class HotelManagementUsersModule {}
