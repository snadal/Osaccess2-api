import { Module } from '@nestjs/common';
import { GetPermissionController } from './queries/get-permission/get-permission.controller';
import { GetPermissionUseCase } from './queries/get-permission/get-permission.use-case';
import { UserModule } from '../user/user.module';
import { TenantModule } from '../tenant/tenant.module';

import { BlockModule } from '../block/block.module';
import { SpaceModule } from '../space/space.module';
import { SubSpaceModule } from '../sub-space/sub-space.module';
import { GetPermissionListController } from './queries/get-permission-list/get-permission-list.controller';
import { GetPermissionListUseCase } from './queries/get-permission-list/get-permission-list.use-case';
import { LogModule } from '../log/log.module';
import { LockSlotModule } from '../lock-slot/lock-slot.module';
import { PostPermissionController } from './commands/post-permission/post-permission.controller';
import { PostPermissionUseCase } from './commands/post-permission/post-permission.use-case';
import { DeletePermissionController } from './commands/delete-permission/delete-permission.controller';
import { DeletePermissionUseCase } from './commands/delete-permission/delete-permission.use-case';

@Module({
  imports: [
    TenantModule,
    UserModule,
    BlockModule,
    SpaceModule,
    SubSpaceModule,
    LockSlotModule,
    LogModule,
  ],
  controllers: [
    PostPermissionController,
    GetPermissionController,
    GetPermissionListController,
    DeletePermissionController,
  ],
  providers: [
    PostPermissionUseCase,
    GetPermissionUseCase,
    GetPermissionListUseCase,
    DeletePermissionUseCase,
  ],
  exports: [
    PostPermissionUseCase,
    GetPermissionUseCase,
    GetPermissionListUseCase,
    DeletePermissionUseCase,
  ],
})
export class PermissionModule {}
