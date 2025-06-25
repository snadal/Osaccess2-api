import { forwardRef, Module } from '@nestjs/common';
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
import { RepositoryModule } from '../repository/repository.module';

@Module({
  imports: [
    RepositoryModule,
    forwardRef(() => BlockModule),
    forwardRef(() => LockSlotModule),
    LogModule,
    OmnilockModule,
  ],
  controllers: [PostLockController, GetLockController, GetLockListController],
  providers: [PostLockUseCase, GetLockUseCase, GetLockListUseCase],
  exports: [PostLockUseCase, GetLockUseCase, GetLockListUseCase],
})
export class LockModule {}
