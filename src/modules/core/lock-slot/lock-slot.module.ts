import { forwardRef, Module } from '@nestjs/common';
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
import { GetLockSlotListController } from './queries/get-lock-slot-list/get-lock-slot-list.controller';
import { GetLockSlotListUseCase } from './queries/get-lock-slot-list/get-lock-slot-list.use-case';
import { LockModule } from '../lock/lock.module';
import { LogModule } from '../log/log.module';
import { DeleteLockSlotController } from './commands/delete-lock-slot/delete-lock-slot.controller';
import { DeleteLockSlotUseCase } from './commands/delete-lock-slot/delete-lock-slot.use-case';

@Module({
  imports: [
    TenantModule,
    BlockModule,
    forwardRef(() => SpaceModule),
    forwardRef(() => SubSpaceModule),
    forwardRef(() => LockModule),
    LogModule,
  ],
  controllers: [
    PostLockSlotController,
    GetLockSlotListController,
    GetLockSlotListByInfrastructureController,
    GetLockSlotController,
    DeleteLockSlotController,
  ],
  providers: [
    PostLockSlotUseCase,
    GetLockSlotListUseCase,
    GetLockSlotListByInfrastructureUseCase,
    GetLockSlotUseCase,
    DeleteLockSlotUseCase,
  ],
  exports: [
    PostLockSlotUseCase,
    GetLockSlotListUseCase,
    GetLockSlotListByInfrastructureUseCase,
    GetLockSlotUseCase,
    DeleteLockSlotUseCase,
  ],
})
export class LockSlotModule {}
