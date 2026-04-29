import { forwardRef, Module } from '@nestjs/common';
import { AccessProfilesModule } from 'src/modules/core/access/access-profiles/access-profiles.module';
import { AccessSchedulersModule } from 'src/modules/core/access/access-schedulers/access-schedulers.module';
import { RolesModule } from 'src/modules/core/iam/roles/roles.module';
import { RepositoryModule } from 'src/modules/repository/repository.module';
import { ConsoleLoggerModule } from 'src/shared/logging/console-logger/console-logger.module';

import { ChangeUserPasswordController } from './use-cases/change-user-password/change-user-password.controller';
import { ChangeUserPasswordUseCase } from './use-cases/change-user-password/change-user-password.use-case';
import { CreateUserController } from './use-cases/create-user/create-user.controller';
import { CreateUserUseCase } from './use-cases/create-user/create-user.use-case';
import { DeleteUserController } from './use-cases/delete-user/delete-user.controller';
import { DeleteUserUseCase } from './use-cases/delete-user/delete-user.use-case';
import { GetUserController } from './use-cases/get-user/get-user.controller';
import { GetUserUseCase } from './use-cases/get-user/get-user.use-case';
import { ListUsersController } from './use-cases/list-users/list-users.controller';
import { ListUsersUseCase } from './use-cases/list-users/list-users.use-case';
import { UpdateLastActivityUseCase } from './use-cases/update-last-activity/update-last-activity.use-case';
import { UpdateUserController } from './use-cases/update-user/update-user.controller';
import { UpdateUserUseCase } from './use-cases/update-user/update-user.use-case';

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
    // GetUserController,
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
    UpdateLastActivityUseCase,
  ],
  exports: [
    CreateUserUseCase,
    GetUserUseCase,
    ListUsersUseCase,
    UpdateUserUseCase,
    DeleteUserUseCase,
    ChangeUserPasswordUseCase,
    UpdateLastActivityUseCase,
  ],
})
export class UsersModule {}
