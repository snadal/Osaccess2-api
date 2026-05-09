import { Module } from '@nestjs/common';
import { AccessCredentialsModule } from 'src/modules/core/access/access-credentials/access-credentials.module';
import { AccessPoliciesModule } from 'src/modules/core/access/access-policies/access-policies.module';
import { UsersModule } from 'src/modules/core/iam/users/users.module';
import { ConsoleLoggerModule } from 'src/shared/logging/console-logger/console-logger.module';

import { HotelCreateUserController } from './use-cases/hotel-create-user/hotel-create-user.controller';
import { HotelCreateUserUseCase } from './use-cases/hotel-create-user/hotel-create-user.use-case';
import { HotelDeleteUserController } from './use-cases/hotel-delete-user/hotel-delete-user.controller';
import { HotelDeleteUserUseCase } from './use-cases/hotel-delete-user/hotel-delete-user.use-case';
import { HotelGenerateUserAccessCredentialsController } from './use-cases/hotel-generate-user-access-credentials/hotel-generate-user-access-credentials.controller';
import { HotelGenerateUserAccessCredentialsUseCase } from './use-cases/hotel-generate-user-access-credentials/hotel-generate-user-access-credentials.use-case';
import { HotelGetUserController } from './use-cases/hotel-get-user/hotel-get-user.controller';
import { HotelGetUserUseCase } from './use-cases/hotel-get-user/hotel-get-user.use-case';
import { HotelListUsersController } from './use-cases/hotel-list-users/hotel-list-users.controller';
import { HotelListUsersUseCase } from './use-cases/hotel-list-users/hotel-list-users.use-case';
import { HotelUpdateUserController } from './use-cases/hotel-update-user/hotel-update-user.controller';
import { HotelUpdateUserUseCase } from './use-cases/hotel-update-user/hotel-update-user.use-case';

@Module({
  imports: [
    UsersModule,
    AccessPoliciesModule,
    AccessCredentialsModule,
    ConsoleLoggerModule,
  ],
  controllers: [
    HotelGenerateUserAccessCredentialsController,
    HotelGetUserController,
    HotelListUsersController,
    HotelCreateUserController,
    HotelUpdateUserController,
    HotelDeleteUserController,
  ],
  providers: [
    HotelGenerateUserAccessCredentialsUseCase,
    HotelGetUserUseCase,
    HotelListUsersUseCase,
    HotelCreateUserUseCase,
    HotelUpdateUserUseCase,
    HotelDeleteUserUseCase,
  ],
  exports: [
    HotelGenerateUserAccessCredentialsUseCase,
    HotelGetUserUseCase,
    HotelListUsersUseCase,
    HotelCreateUserUseCase,
    HotelUpdateUserUseCase,
    HotelDeleteUserUseCase,
  ],
})
export class HotelUsersModule {}
