import { forwardRef, Module } from '@nestjs/common';
import { LockSlotModule } from '../lock-slot/lock-slot.module';
import { GetLockController } from './queries/get-lock/get-lock.controller';
import { GetLockUseCase } from './queries/get-lock/get-lock.use-case';
import { PostLockController } from './commands/post-lock/post-lock.controller';
import { PostLockUseCase } from './commands/post-lock/post-lock.use-case';
import { GetLockListController } from './queries/get-lock-list/get-lock-list.controller';
import { GetLockListUseCase } from './queries/get-lock-list/get-lock-list.user-case';
import { LogModule } from '../log/log.module';
import { OmnilockModule } from 'src/modules/services/omnilock/omnilock.module';
import { RepositoryModule } from '../repository/repository.module';
import { FloorModule } from '../floor/floor.module';
import { ZoneModule } from '../zone/zone.module';
import { DeleteLockController } from './commands/delete-lock/delete-lock.controller';
import { DeleteLockUseCase } from './commands/delete-lock/delete-lock.use-case';
import { PutLockController } from './commands/put-lock/put-lock.controller';
import { PutLockUseCase } from './commands/put-lock/put-lock.use-case';

@Module({
  imports: [
    RepositoryModule,
    forwardRef(() => FloorModule),
    forwardRef(() => ZoneModule),
    forwardRef(() => LockSlotModule),
    LogModule,
    OmnilockModule,
  ],
  controllers: [
    PostLockController,
    GetLockController,
    GetLockListController,
    DeleteLockController,
    PutLockController,
  ],
  providers: [
    PostLockUseCase,
    GetLockUseCase,
    GetLockListUseCase,
    DeleteLockUseCase,
    PutLockUseCase,
  ],
  exports: [
    PostLockUseCase,
    GetLockUseCase,
    GetLockListUseCase,
    DeleteLockUseCase,
    PutLockUseCase,
  ],
})
export class LockModule {}
