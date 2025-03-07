import { Module } from '@nestjs/common';
import { TenantModule } from '../tenant/tenant.module';
import { SubSpaceModule } from '../sub-space/sub-space.module';
import { GetLockSlotController } from './queries/get-lock-slot/get-lock-slot.controller';
import { GetLockSlotUseCase } from './queries/get-lock-slot/get-lock-slot.use-case';
import { PostLockSlotUseCase } from './commands/post-lock-slot/post-lock-slot.use-case';
import { PostLockSlotController } from './commands/post-lock-slot/post-lock-slot.controller';
import { GetLockSlotListByInfrastructureController } from './queries/get-lock-slot-list-by-infrastructure/get-lock-slot-list-by-infrastructure.controller';
import { GetLockSlotListByInfrastructureUseCase } from './queries/get-lock-slot-list-by-infrastructure/get-lock-slot-list-by-infrastructure.use-case';
import { SpaceModule } from '../space/space.module';
import { BlockModule } from '../block/block.module';

@Module({
  imports: [TenantModule, BlockModule, SpaceModule, SubSpaceModule],
  controllers: [
    PostLockSlotController,
    GetLockSlotListByInfrastructureController,
    GetLockSlotController,
  ],
  providers: [
    PostLockSlotUseCase,
    GetLockSlotListByInfrastructureUseCase,
    GetLockSlotUseCase,
  ],
  exports: [
    PostLockSlotUseCase,
    GetLockSlotListByInfrastructureUseCase,
    GetLockSlotUseCase,
  ],
})
export class LockSlotModule {}
