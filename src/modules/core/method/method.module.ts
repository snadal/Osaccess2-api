import { Module } from '@nestjs/common';
import { FloorModule } from 'src/modules/core/floor/floor.module';
import { LockSlotModule } from 'src/modules/core/lock-slot/lock-slot.module';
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
import { PermissionModule } from 'src/modules/core/permissions/permissions.module';
import { SpaceModule } from 'src/modules/core/space/space.module';
import { SubSpaceModule } from 'src/modules/core/sub-space/sub-space.module';
import { UsersModule } from 'src/modules/core/users/users.module';
import { ZoneModule } from 'src/modules/core/zone/zone.module';
import { RepositoryModule } from 'src/modules/repository/repository.module';
import { ConsoleLoggerModule } from 'src/shared/logging/console-logger/console-logger.module';

@Module({
  imports: [
    RepositoryModule,
    UsersModule,
    FloorModule,
    ZoneModule,
    SpaceModule,
    SubSpaceModule,
    LockSlotModule,
    PermissionModule,
    ConsoleLoggerModule,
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
