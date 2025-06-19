import { Module } from '@nestjs/common';
import { TenantModule } from '../tenant/tenant.module';
import { PostLockSlotActivityController } from './commands/post-lock-activity/post-lock-slot-activity.controller';
import { PostLockSlotActivityUseCase } from './commands/post-lock-activity/post-lock-slot-activity.use-case';
import { LockModule } from '../lock/lock.module';
import { KeyModule } from '../key/key.module';
import { GetLockSlotActivityListUseCase } from './queries/get-lock-slot-activity-list/get-lock-slot-activity-list.use-case';
import { GetLockSlotActivityListController } from './queries/get-lock-slot-activity-list/get-lock-slot-activity-list.controller';
import { LogModule } from '../log/log.module';
import { LockSlotModule } from '../lock-slot/lock-slot.module';

@Module({
  imports: [TenantModule, LockModule, LockSlotModule, KeyModule, LogModule],
  controllers: [
    PostLockSlotActivityController,
    GetLockSlotActivityListController,
  ],
  providers: [PostLockSlotActivityUseCase, GetLockSlotActivityListUseCase],
  exports: [PostLockSlotActivityUseCase, GetLockSlotActivityListUseCase],
})
export class LockSlotActivityModule {}
