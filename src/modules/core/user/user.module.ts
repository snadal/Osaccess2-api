import { Module } from '@nestjs/common';
import { RepositoryModule } from 'src/modules/repository/repository.module';
import { LogModule } from '../log/log.module';
import { PostUserController } from './commands/post-user/post-user.controller';
import { PostUserUseCase } from './commands/post-user/post-user.use-case';
import { GetUserController } from './queries/get-user/get-user.controller';
import { GetUserUseCase } from './queries/get-user/get-user.use-case';
import { GetUserListController } from './queries/get-user-list/get-user-list.controller';
import { GetUserListUseCase } from './queries/get-user-list/get-user-list.use-case';
import { PutUserController } from './commands/put-user/put-user.controller';
import { PutUserUseCase } from './commands/put-user/put-user.use-case';
import { DeleteUserController } from './commands/delete-user/delete-user.controller';
import { DeleteUserUseCase } from './commands/delete-user/delete-user.use-case';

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
