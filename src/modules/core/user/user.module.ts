import { Module } from '@nestjs/common';
import { LogModule } from 'src/modules/core/log/log.module';
import { DeleteUserController } from 'src/modules/core/user/commands/delete-user/delete-user.controller';
import { DeleteUserUseCase } from 'src/modules/core/user/commands/delete-user/delete-user.use-case';
import { PostUserController } from 'src/modules/core/user/commands/post-user/post-user.controller';
import { PostUserUseCase } from 'src/modules/core/user/commands/post-user/post-user.use-case';
import { PutUserController } from 'src/modules/core/user/commands/put-user/put-user.controller';
import { PutUserUseCase } from 'src/modules/core/user/commands/put-user/put-user.use-case';
import { GetUserController } from 'src/modules/core/user/queries/get-user/get-user.controller';
import { GetUserUseCase } from 'src/modules/core/user/queries/get-user/get-user.use-case';
import { GetUserListController } from 'src/modules/core/user/queries/get-user-list/get-user-list.controller';
import { GetUserListUseCase } from 'src/modules/core/user/queries/get-user-list/get-user-list.use-case';
import { RepositoryModule } from 'src/modules/repository/repository.module';

@Module({
  imports: [RepositoryModule, LogModule],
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
export class UserModule {}
