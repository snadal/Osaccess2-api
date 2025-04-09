import { Module } from '@nestjs/common';
import { TenantModule } from '../tenant/tenant.module';
import { PostLockActivityController } from './commands/post-lock-activity/post-lock-activity.controller';
import { PostLockActivityUseCase } from './commands/post-lock-activity/post-lock-activity.use-case';
import { LockModule } from '../lock/lock.module';
import { KeyModule } from '../key/key.module';

@Module({
  imports: [TenantModule, LockModule, KeyModule],
  controllers: [PostLockActivityController],
  providers: [PostLockActivityUseCase],
  exports: [PostLockActivityUseCase],
})
export class LockActivityModule {}
