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
import { DeleteMethodController } from './commands/delete-method/delete-method.controller';
import { DeleteMethodUseCase } from './commands/delete-method/delete-method.use-case';
import { PutMethodController } from './commands/put-method/put-method.controller';
import { PutMethodUseCase } from './commands/put-method/put-method.use-case';
import { CardOSAccessModule } from '../../services/cardosaccess/cardosaccess.module';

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
    CardOSAccessModule,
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
