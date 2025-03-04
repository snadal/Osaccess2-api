import { Module } from '@nestjs/common';
import { TenantModule } from '../tenant/tenant.module';
import { SubSpaceModule } from '../sub-space/sub-space.module';
import { GetLockSlotController } from './queries/get-lock-slot/get-lock-slot.controller';
import { GetLockSlotUseCase } from './queries/get-lock-slot/get-lock-slot.use-case';
import { PostLockSlotUseCase } from './commands/post-lock-slot/post-lock-slot.use-case';
import { PostLockSlotController } from './commands/post-lock-slot/post-lock-slot.controller';

@Module({
  imports: [TenantModule, SubSpaceModule],
  controllers: [PostLockSlotController, GetLockSlotController],
  providers: [PostLockSlotUseCase, GetLockSlotUseCase],
  exports: [PostLockSlotUseCase, GetLockSlotUseCase],
})
export class LockSlotModule {}
