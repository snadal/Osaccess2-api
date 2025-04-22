import { Module } from '@nestjs/common';
import { TenantModule } from '../tenant/tenant.module';
import { PostLockActivityController } from './commands/post-lock-activity/post-lock-activity.controller';
import { PostLockActivityUseCase } from './commands/post-lock-activity/post-lock-activity.use-case';
import { LockModule } from '../lock/lock.module';
import { KeyModule } from '../key/key.module';
import { GetLockActivityListUseCase } from './queries/get-lock-activity-list/get-lock-activity-list.use-case';
import { GetLockActivityListController } from './queries/get-lock-activity-list/get-lock-activity-list.controller';

@Module({
  imports: [TenantModule, LockModule, KeyModule],
  controllers: [PostLockActivityController, GetLockActivityListController],
  providers: [PostLockActivityUseCase, GetLockActivityListUseCase],
  exports: [PostLockActivityUseCase, GetLockActivityListUseCase],
})
export class LockActivityModule {}
