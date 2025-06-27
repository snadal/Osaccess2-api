import { Module } from '@nestjs/common';
import { GetPermissionController } from './queries/get-permission/get-permission.controller';
import { GetPermissionUseCase } from './queries/get-permission/get-permission.use-case';
import { UserModule } from '../user/user.module';
import { PostPermissionController } from './commands/post-permission/post-permission.controller';
import { PostPermissionUseCase } from './commands/post-permission/post-permission.use-case';
import { SpaceModule } from '../space/space.module';
import { SubSpaceModule } from '../sub-space/sub-space.module';
import { GetPermissionListController } from './queries/get-permission-list/get-permission-list.controller';
import { GetPermissionListUseCase } from './queries/get-permission-list/get-permission-list.use-case';
import { LogModule } from '../log/log.module';
import { LockSlotModule } from '../lock-slot/lock-slot.module';
import { RepositoryModule } from '../repository/repository.module';
import { FloorModule } from '../floor/floor.module';
import { ZoneModule } from '../zone/zone.module';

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
  ],
  providers: [
    PostPermissionUseCase,
    GetPermissionUseCase,
    GetPermissionListUseCase,
  ],
  exports: [
    PostPermissionUseCase,
    GetPermissionUseCase,
    GetPermissionListUseCase,
  ],
})
export class PermissionModule {}
