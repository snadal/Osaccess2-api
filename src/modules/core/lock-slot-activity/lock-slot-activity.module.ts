import { Module } from '@nestjs/common';
import { PostLockSlotActivityController } from './commands/post-lock-activity/post-lock-slot-activity.controller';
import { PostLockSlotActivityUseCase } from './commands/post-lock-activity/post-lock-slot-activity.use-case';
import { LockModule } from '../lock/lock.module';
import { KeyModule } from '../key/key.module';
import { GetLockSlotActivityListUseCase } from './queries/get-lock-slot-activity-list/get-lock-slot-activity-list.use-case';
import { GetLockSlotActivityListController } from './queries/get-lock-slot-activity-list/get-lock-slot-activity-list.controller';
import { LogModule } from '../log/log.module';
import { LockSlotModule } from '../lock-slot/lock-slot.module';
import { RepositoryModule } from 'src/modules/repository/repository.module';

@Module({
  imports: [RepositoryModule, LockModule, LockSlotModule, KeyModule, LogModule],
  controllers: [
    PostLockSlotActivityController,
    GetLockSlotActivityListController,
  ],
  providers: [PostLockSlotActivityUseCase, GetLockSlotActivityListUseCase],
  exports: [PostLockSlotActivityUseCase, GetLockSlotActivityListUseCase],
})
export class LockSlotActivityModule {}
