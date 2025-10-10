import { Module } from '@nestjs/common';
import { FloorModule } from 'src/modules/core/floor/floor.module';
import { LockSlotModule } from 'src/modules/core/lock-slot/lock-slot.module';
import { LogModule } from 'src/modules/core/log/log.module';
import { DeleteMethodController } from 'src/modules/core/method/commands/delete-method/delete-method.controller';
import { DeleteMethodUseCase } from 'src/modules/core/method/commands/delete-method/delete-method.use-case';
import { PostMethodController } from 'src/modules/core/method/commands/post-method/post-method.controller';
import { PostMethodUseCase } from 'src/modules/core/method/commands/post-method/post-method.use-case';
import { PutMethodController } from 'src/modules/core/method/commands/put-method/put-method.controller';
import { PutMethodUseCase } from 'src/modules/core/method/commands/put-method/put-method.use-case';
import { GetMethodController } from 'src/modules/core/method/queries/get-method/get-method.controller';
import { GetMethodUseCase } from 'src/modules/core/method/queries/get-method/get-method.use-case';
import { GetMethodListController } from 'src/modules/core/method/queries/get-method-list/get-method-list.controller';
import { GetMethodListUseCase } from 'src/modules/core/method/queries/get-method-list/get-method-list.use-case';
import { PermissionModule } from 'src/modules/core/permission/permission.module';
import { SpaceModule } from 'src/modules/core/space/space.module';
import { SubSpaceModule } from 'src/modules/core/sub-space/sub-space.module';
import { UserModule } from 'src/modules/core/user/user.module';
import { ZoneModule } from 'src/modules/core/zone/zone.module';
import { RepositoryModule } from 'src/modules/repository/repository.module';

@Module({
  imports: [
    RepositoryModule,
    UserModule,
    FloorModule,
    ZoneModule,
    SpaceModule,
    SubSpaceModule,
    LockSlotModule,
    PermissionModule,
    LogModule,
  ],
  controllers: [
    PostMethodController,
    GetMethodController,
    GetMethodListController,
    DeleteMethodController,
    PutMethodController,
  ],
  providers: [
    PostMethodUseCase,
    GetMethodUseCase,
    GetMethodListUseCase,
    DeleteMethodUseCase,
    PutMethodUseCase,
  ],
  exports: [
    PostMethodUseCase,
    GetMethodUseCase,
    GetMethodListUseCase,
    DeleteMethodUseCase,
    PutMethodUseCase,
  ],
})
export class MethodModule {}
