import { Module } from '@nestjs/common';
import { PostUserController } from './commands/post-user/post-user.controller';
import { GetUserController } from './queries/get-user/get-user.controller';
import { PostUserUseCase } from './commands/post-user/post-user.use-case';
import { GetUserUseCase } from './queries/get-user/get-user.use-case';
import { TenantModule } from '../tenant/tenant.module';
import { GetUserListController } from './queries/get-user-list/get-user-list.controller';
import { GetUserListUseCase } from './queries/get-user-list/get-user-list.use-case';

@Module({
  imports: [TenantModule],
  controllers: [PostUserController, GetUserController, GetUserListController],
  providers: [PostUserUseCase, GetUserUseCase, GetUserListUseCase],
  exports: [PostUserUseCase, GetUserUseCase, GetUserListUseCase],
})
export class UserModule {}
