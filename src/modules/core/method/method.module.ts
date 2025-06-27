import { Module } from '@nestjs/common';
import { GetMethodController } from './queries/get-method/get-method.controller';
import { GetMethodUseCase } from './queries/get-method/get-method.use-case';
import { TenantModule } from '../tenant/tenant.module';
import { BlockModule } from '../block/block.module';
import { UserModule } from '../user/user.module';
import { PostMethodController } from './commands/post-method/post-method.controller';
import { PostMethodUseCase } from './commands/post-method/post-method.use-case';
import { SubSpaceModule } from '../sub-space/sub-space.module';
import { SpaceModule } from '../space/space.module';
import { KeyModule } from '../key/key.module';
import { LockSlotModule } from '../lock-slot/lock-slot.module';
import { GetMethodListController } from './queries/get-method-list/get-method-list.controller';
import { GetMethodListUseCase } from './queries/get-method-list/get-method-list.use-case';
import { PermissionModule } from '../permission/permission.module';
import { LogModule } from '../log/log.module';
import { DeleteMethodController } from './commands/delete-method/delete-method.controller';
import { DeleteMethodUseCase } from './commands/delete-method/delete-method.use-case';

@Module({
  imports: [
    TenantModule,
    UserModule,
    BlockModule,
    SpaceModule,
    SubSpaceModule,
    KeyModule,
    LockSlotModule,
    PermissionModule,
    LogModule,
  ],
  controllers: [
    PostMethodController,
    GetMethodController,
    GetMethodListController,
    DeleteMethodController,
  ],
  providers: [
    PostMethodUseCase,
    GetMethodUseCase,
    GetMethodListUseCase,
    DeleteMethodUseCase,
  ],
  exports: [
    PostMethodUseCase,
    GetMethodUseCase,
    GetMethodListUseCase,
    DeleteMethodUseCase,
  ],
})
export class MethodModule {}
