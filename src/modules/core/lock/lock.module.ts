import { Module } from '@nestjs/common';
import { LockSlotModule } from '../lock-slot/lock-slot.module';
import { GetLockController } from './queries/get-lock/get-lock.controller';
import { GetLockUseCase } from './queries/get-lock/get-lock.use-case';
import { PostLockController } from './commands/post-lock/post-lock.controller';
import { PostLockUseCase } from './commands/post-lock/post-lock.use-case';
import { GetLockListController } from './queries/get-lock-list/get-lock-list.controller';
import { GetLockListUseCase } from './queries/get-lock-list/get-lock-list.user-case';
import { LogModule } from '../log/log.module';
import { OmnilockModule } from 'src/modules/integration/omnilock/omnilock.module';
import { RepositoryModule } from 'src/modules/repository/repository.module';
import { FloorModule } from '../floor/floor.module';
import { ZoneModule } from '../zone/zone.module';
import { DeleteLockController } from './commands/delete-lock/delete-lock.controller';
import { DeleteLockUseCase } from './commands/delete-lock/delete-lock.use-case';
import { PutLockController } from './commands/put-lock/put-lock.controller';
import { PutLockUseCase } from './commands/put-lock/put-lock.use-case';
import { GetLockParamsController } from './queries/get-lock-params/get-lock-params.controller';
import { GetLockParamsUseCase } from './queries/get-lock-params/get-lock-params.use-case';

@Module({
  imports: [
    RepositoryModule,
    FloorModule,
    ZoneModule,
    LockSlotModule,
    LogModule,
    OmnilockModule,
  ],
  controllers: [
    PostLockController,
    GetLockParamsController,
    GetLockController,
    GetLockListController,
    DeleteLockController,
    PutLockController,
  ],
  providers: [
    PostLockUseCase,
    GetLockParamsUseCase,
    GetLockUseCase,
    GetLockListUseCase,
    DeleteLockUseCase,
    PutLockUseCase,
  ],
  exports: [
    PostLockUseCase,
    GetLockParamsUseCase,
    GetLockUseCase,
    GetLockListUseCase,
    DeleteLockUseCase,
    PutLockUseCase,
  ],
})
export class LockModule {}
