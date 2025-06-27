import { Module, forwardRef } from '@nestjs/common';
import { PostUserController } from './commands/post-user/post-user.controller';
import { GetUserController } from './queries/get-user/get-user.controller';
import { PostUserUseCase } from './commands/post-user/post-user.use-case';
import { GetUserUseCase } from './queries/get-user/get-user.use-case';
import { GetUserListController } from './queries/get-user-list/get-user-list.controller';
import { GetUserListUseCase } from './queries/get-user-list/get-user-list.use-case';
import { DeleteUserController } from './commands/command/delete-user/delete-user.controller';
import { DeleteUserUseCase } from './commands/command/delete-user/delete-user.use-case';
import { LogModule } from '../log/log.module';

@Module({
  imports: [forwardRef(() => RepositoryModule)],
  controllers: [PostUserController, GetUserController, GetUserListController],
  providers: [PostUserUseCase, GetUserUseCase, GetUserListUseCase],
  exports: [PostUserUseCase, GetUserUseCase, GetUserListUseCase],
  imports: [TenantModule, LogModule],
  controllers: [
    PostUserController,
    GetUserController,
    GetUserListController,
    DeleteUserController,
  ],
  providers: [
    PostUserUseCase,
    GetUserUseCase,
    GetUserListUseCase,
    DeleteUserUseCase,
  ],
  exports: [
    PostUserUseCase,
    GetUserUseCase,
    GetUserListUseCase,
    DeleteUserUseCase,
  ],
})
export class UserModule {}
