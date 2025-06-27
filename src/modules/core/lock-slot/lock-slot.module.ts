import { forwardRef, Module } from '@nestjs/common';
import { SubSpaceModule } from '../sub-space/sub-space.module';
import { GetLockSlotController } from './queries/get-lock-slot/get-lock-slot.controller';
import { GetLockSlotUseCase } from './queries/get-lock-slot/get-lock-slot.use-case';
import { PostLockSlotUseCase } from './commands/post-lock-slot/post-lock-slot.use-case';
import { PostLockSlotController } from './commands/post-lock-slot/post-lock-slot.controller';
import { GetLockSlotListByInfrastructureController } from './queries/get-lock-slot-list-by-infrastructure/get-lock-slot-list-by-infrastructure.controller';
import { GetLockSlotListByInfrastructureUseCase } from './queries/get-lock-slot-list-by-infrastructure/get-lock-slot-list-by-infrastructure.use-case';
import { SpaceModule } from '../space/space.module';
import { GetLockSlotListController } from './queries/get-lock-slot-list/get-lock-slot-list.controller';
import { GetLockSlotListUseCase } from './queries/get-lock-slot-list/get-lock-slot-list.use-case';
import { LockModule } from '../lock/lock.module';
import { LogModule } from '../log/log.module';
import { RepositoryModule } from '../repository/repository.module';
import { FloorModule } from '../floor/floor.module';
import { ZoneModule } from '../zone/zone.module';

@Module({
  imports: [
    RepositoryModule,
    ZoneModule,
    FloorModule,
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
  ],
  providers: [
    PostLockSlotUseCase,
    GetLockSlotListUseCase,
    GetLockSlotListByInfrastructureUseCase,
    GetLockSlotUseCase,
  ],
  exports: [
    PostLockSlotUseCase,
    GetLockSlotListUseCase,
    GetLockSlotListByInfrastructureUseCase,
    GetLockSlotUseCase,
  ],
})
export class LockSlotModule {}
