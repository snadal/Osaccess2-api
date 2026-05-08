import { forwardRef, Module } from '@nestjs/common';
import { AccessProfilesModule } from 'src/modules/core/access/access-profiles/access-profiles.module';
import { AccessSchedulersModule } from 'src/modules/core/access/access-schedulers/access-schedulers.module';
import { RolesModule } from 'src/modules/core/iam/roles/roles.module';
import { RepositoryModule } from 'src/modules/repository/repository.module';
import { ConsoleLoggerModule } from 'src/shared/logging/console-logger/console-logger.module';

import { ChangeUserPasswordUseCase } from './use-cases/change-user-password/change-user-password.use-case';
import { CreateUserUseCase } from './use-cases/create-user/create-user.use-case';
import { DeleteUserUseCase } from './use-cases/delete-user/delete-user.use-case';
import { GetUserUseCase } from './use-cases/get-user/get-user.use-case';
import { ListUsersUseCase } from './use-cases/list-users/list-users.use-case';
import { UpdateUserLastActivityUseCase } from './use-cases/update-user-last-activity/update-user-last-activity.use-case';
import { UpdateUserUseCase } from './use-cases/update-user/update-user.use-case';
import { GetUserController } from './use-cases/get-user/get-user.controller';

@Module({
  imports: [
    RepositoryModule,
    ConsoleLoggerModule,
    forwardRef(() => AccessProfilesModule),
    forwardRef(() => RolesModule),
    forwardRef(() => AccessSchedulersModule),
  ],
  controllers: [
    // CreateUserController,
    GetUserController,
    // ListUsersController,
    // UpdateUserController,
    // DeleteUserController,
    // ChangeUserPasswordController,
  ],
  providers: [
    CreateUserUseCase,
    GetUserUseCase,
    ListUsersUseCase,
    UpdateUserUseCase,
    DeleteUserUseCase,
    ChangeUserPasswordUseCase,
    UpdateUserLastActivityUseCase,
  ],
  exports: [
    CreateUserUseCase,
    GetUserUseCase,
    ListUsersUseCase,
    UpdateUserUseCase,
    DeleteUserUseCase,
    ChangeUserPasswordUseCase,
    UpdateUserLastActivityUseCase,
  ],
})
export class UsersModule {}
