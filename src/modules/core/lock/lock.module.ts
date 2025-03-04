import { Module } from '@nestjs/common';
import { TenantModule } from '../tenant/tenant.module';
import { LockSlotModule } from '../lock-slot/lock-slot.module';
import { GetLockController } from './queries/get-lock/get-lock.controller';
import { GetLockUseCase } from './queries/get-lock/get-lock.use-case';
import { PostLockController } from './commands/post-lock/post-lock.controller';
import { PostLockUseCase } from './commands/post-lock/post-lock.use-case';
import { BlockModule } from '../block/block.module';

@Module({
  imports: [TenantModule, BlockModule, LockSlotModule],
  controllers: [PostLockController, GetLockController],
  providers: [PostLockUseCase, GetLockUseCase],
  exports: [PostLockUseCase, GetLockUseCase],
})
export class LockModule {}
