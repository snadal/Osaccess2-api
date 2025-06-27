import { Module } from '@nestjs/common';
import { GetMethodController } from './queries/get-method/get-method.controller';
import { GetMethodUseCase } from './queries/get-method/get-method.use-case';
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
import { RepositoryModule } from '../repository/repository.module';
import { FloorModule } from '../floor/floor.module';
import { ZoneModule } from '../zone/zone.module';

@Module({
  imports: [
    RepositoryModule,
    UserModule,
    FloorModule,
    ZoneModule,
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
  ],
  providers: [PostMethodUseCase, GetMethodUseCase, GetMethodListUseCase],
  exports: [PostMethodUseCase, GetMethodUseCase, GetMethodListUseCase],
})
export class MethodModule {}
