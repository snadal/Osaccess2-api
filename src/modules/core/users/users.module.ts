import { forwardRef, Module } from '@nestjs/common';
import { AccessGroupsModule } from 'src/modules/core/access-groups/access-groups.module';
import { SystemPermissionsModule } from 'src/modules/core/system-permissions/system-permissions.module';
import { RepositoryModule } from 'src/modules/repository/repository.module';
import { ConsoleLoggerModule } from 'src/shared/logging/console-logger/console-logger.module';

import { CreateUserController } from './use-cases/create-user/create-user.controller';
import { CreateUserUseCase } from './use-cases/create-user/create-user.use-case';
import { DeleteUserController } from './use-cases/delete-user/delete-user.controller';
import { DeleteUserUseCase } from './use-cases/delete-user/delete-user.use-case';
import { GetUserController } from './use-cases/get-user/get-user.controller';
import { GetUserUseCase } from './use-cases/get-user/get-user.use-case';
import { ListUsersController } from './use-cases/list-users/list-users.controller';
import { ListUsersUseCase } from './use-cases/list-users/list-users.use-case';
import { UpdateUserController } from './use-cases/update-user/update-user.controller';
import { UpdateUserUseCase } from './use-cases/update-user/update-user.use-case';

@Module({
  imports: [
    RepositoryModule,
    ConsoleLoggerModule,
    forwardRef(() => AccessGroupsModule),
    SystemPermissionsModule,
  ],
  controllers: [
    CreateUserController,
    GetUserController,
    ListUsersController,
    UpdateUserController,
    DeleteUserController,
  ],
  providers: [
    CreateUserUseCase,
    GetUserUseCase,
    ListUsersUseCase,
    UpdateUserUseCase,
    DeleteUserUseCase,
  ],
  exports: [
    CreateUserUseCase,
    GetUserUseCase,
    ListUsersUseCase,
    UpdateUserUseCase,
    DeleteUserUseCase,
  ],
})
export class UsersModule {}
