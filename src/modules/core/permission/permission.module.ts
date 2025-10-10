import { Module } from '@nestjs/common';
import { FloorModule } from 'src/modules/core/floor/floor.module';
import { LockSlotModule } from 'src/modules/core/lock-slot/lock-slot.module';
import { LogModule } from 'src/modules/core/log/log.module';
import { DeletePermissionController } from 'src/modules/core/permission/commands/delete-permission/delete-permission.controller';
import { DeletePermissionUseCase } from 'src/modules/core/permission/commands/delete-permission/delete-permission.use-case';
import { PostPermissionController } from 'src/modules/core/permission/commands/post-permission/post-permission.controller';
import { PostPermissionUseCase } from 'src/modules/core/permission/commands/post-permission/post-permission.use-case';
import { PutPermissionController } from 'src/modules/core/permission/commands/put-permission/put-permission.controller';
import { PutPermissionUseCase } from 'src/modules/core/permission/commands/put-permission/put-permission.use-case';
import { GetPermissionController } from 'src/modules/core/permission/queries/get-permission/get-permission.controller';
import { GetPermissionUseCase } from 'src/modules/core/permission/queries/get-permission/get-permission.use-case';
import { GetPermissionListController } from 'src/modules/core/permission/queries/get-permission-list/get-permission-list.controller';
import { GetPermissionListUseCase } from 'src/modules/core/permission/queries/get-permission-list/get-permission-list.use-case';
import { SpaceModule } from 'src/modules/core/space/space.module';
import { SubSpaceModule } from 'src/modules/core/sub-space/sub-space.module';
import { UserModule } from 'src/modules/core/user/user.module';
import { ZoneModule } from 'src/modules/core/zone/zone.module';
import { RepositoryModule } from 'src/modules/repository/repository.module';

@Module({
  imports: [
    RepositoryModule,
    UserModule,
    ZoneModule,
    FloorModule,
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
    PutPermissionController,
  ],
  providers: [
    PostPermissionUseCase,
    GetPermissionUseCase,
    GetPermissionListUseCase,
    DeletePermissionUseCase,
    PutPermissionUseCase,
  ],
  exports: [
    PostPermissionUseCase,
    GetPermissionUseCase,
    GetPermissionListUseCase,
    DeletePermissionUseCase,
    PutPermissionUseCase,
  ],
})
export class PermissionModule {}
