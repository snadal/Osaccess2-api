import { forwardRef, Module } from '@nestjs/common';
import { TenantModule } from '../tenant/tenant.module';
import { LockSlotModule } from '../lock-slot/lock-slot.module';
import { GetLockController } from './queries/get-lock/get-lock.controller';
import { GetLockUseCase } from './queries/get-lock/get-lock.use-case';
import { PostLockController } from './commands/post-lock/post-lock.controller';
import { PostLockUseCase } from './commands/post-lock/post-lock.use-case';
import { BlockModule } from '../block/block.module';
import { GetLockListController } from './queries/get-lock-list/get-lock-list.controller';
import { GetLockListUseCase } from './queries/get-lock-list/get-lock-list.user-case';
import { LogModule } from '../log/log.module';
import { OmnilockModule } from 'src/modules/services/omnilock/omnilock.module';
import { DeleteLockController } from './commands/delete-lock/delete-lock.controller';
import { DeleteLockUseCase } from './commands/delete-lock/delete-lock.use-case';

@Module({
  imports: [
    TenantModule,
    forwardRef(() => BlockModule),
    forwardRef(() => LockSlotModule),
    LogModule,
    OmnilockModule,
  ],
  controllers: [
    PostLockController,
    GetLockController,
    GetLockListController,
    DeleteLockController,
  ],
  providers: [
    PostLockUseCase,
    GetLockUseCase,
    GetLockListUseCase,
    DeleteLockUseCase,
  ],
  exports: [
    PostLockUseCase,
    GetLockUseCase,
    GetLockListUseCase,
    DeleteLockUseCase,
  ],
})
export class LockModule {}
