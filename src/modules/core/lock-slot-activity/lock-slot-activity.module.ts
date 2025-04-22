import { Module } from '@nestjs/common';
import { TenantModule } from '../tenant/tenant.module';
import { PostLockSlotActivityController } from './commands/post-lock-activity/post-lock-slot-activity.controller';
import { PostLockSlotActivityUseCase } from './commands/post-lock-activity/post-lock-slot-activity.use-case';
import { LockModule } from '../lock/lock.module';
import { KeyModule } from '../key/key.module';
import { GetLockSlotActivityListUseCase } from './queries/get-lock-slot-activity-list/get-lock-slot-activity-list.use-case';
import { GetLockSlotActivityListController } from './queries/get-lock-slot-activity-list/get-lock-slot-activity-list.controller';

@Module({
  imports: [TenantModule, LockModule, KeyModule],
  controllers: [
    PostLockSlotActivityController,
    GetLockSlotActivityListController,
  ],
  providers: [PostLockSlotActivityUseCase, GetLockSlotActivityListUseCase],
  exports: [PostLockSlotActivityUseCase, GetLockSlotActivityListUseCase],
})
export class LockSlotActivityModule {}
