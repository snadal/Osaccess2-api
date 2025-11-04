import { Module } from '@nestjs/common';
import { RepositoryModule } from 'src/modules/repository/repository.module';
import { ConsoleLoggerModule } from 'src/shared/logging/console-logger/console-logger.module';

import { DeleteUserController } from './use-cases/delete-user/delete-user.controller';
import { DeleteUserUseCase } from './use-cases/delete-user/delete-user.use-case';
import { GetUserController } from './use-cases/get-user/get-user.controller';
import { GetUserUseCase } from './use-cases/get-user/get-user.use-case';
import { GetUserListController } from './use-cases/get-user-list/get-user-list.controller';
import { GetUserListUseCase } from './use-cases/get-user-list/get-user-list.use-case';
import { PostUserController } from './use-cases/post-user/post-user.controller';
import { PostUserUseCase } from './use-cases/post-user/post-user.use-case';
import { PutUserController } from './use-cases/put-user/put-user.controller';
import { PutUserUseCase } from './use-cases/put-user/put-user.use-case';

@Module({
  imports: [RepositoryModule, ConsoleLoggerModule],
  controllers: [
    PostUserController,
    GetUserController,
    GetUserListController,
    PutUserController,
    DeleteUserController,
  ],
  providers: [
    PostUserUseCase,
    GetUserUseCase,
    GetUserListUseCase,
    PutUserUseCase,
    DeleteUserUseCase,
  ],
  exports: [
    PostUserUseCase,
    GetUserUseCase,
    GetUserListUseCase,
    PutUserUseCase,
    DeleteUserUseCase,
  ],
})
export class UsersModule {}
