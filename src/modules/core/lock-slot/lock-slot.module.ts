import { Module } from '@nestjs/common';
import { FloorModule } from 'src/modules/core/floor/floor.module';
import { DeleteLockSlotController } from 'src/modules/core/lock-slot/commands/delete-lock-slot/delete-lock-slot.controller';
import { DeleteLockSlotUseCase } from 'src/modules/core/lock-slot/commands/delete-lock-slot/delete-lock-slot.use-case';
import { PostLockSlotController } from 'src/modules/core/lock-slot/commands/post-lock-slot/post-lock-slot.controller';
import { PostLockSlotUseCase } from 'src/modules/core/lock-slot/commands/post-lock-slot/post-lock-slot.use-case';
import { PutLockSlotController } from 'src/modules/core/lock-slot/commands/put-lock-slot/put-lock-slot.controller';
import { PutLockSlotUseCase } from 'src/modules/core/lock-slot/commands/put-lock-slot/put-lock-slot.use-case';
import { GetLockSlotController } from 'src/modules/core/lock-slot/queries/get-lock-slot/get-lock-slot.controller';
import { GetLockSlotUseCase } from 'src/modules/core/lock-slot/queries/get-lock-slot/get-lock-slot.use-case';
import { GetLockSlotListController } from 'src/modules/core/lock-slot/queries/get-lock-slot-list/get-lock-slot-list.controller';
import { GetLockSlotListUseCase } from 'src/modules/core/lock-slot/queries/get-lock-slot-list/get-lock-slot-list.use-case';
import { GetLockSlotListByInfrastructureController } from 'src/modules/core/lock-slot/queries/get-lock-slot-list-by-infrastructure/get-lock-slot-list-by-infrastructure.controller';
import { GetLockSlotListByInfrastructureUseCase } from 'src/modules/core/lock-slot/queries/get-lock-slot-list-by-infrastructure/get-lock-slot-list-by-infrastructure.use-case';
import { SpacesModule } from 'src/modules/core/spaces/spaces.module';
import { SubSpaceModule } from 'src/modules/core/sub-space/sub-space.module';
import { ZonesModule } from 'src/modules/core/zones/zones.module';
import { RepositoryModule } from 'src/modules/repository/repository.module';
import { ConsoleLoggerModule } from 'src/shared/logging/console-logger/console-logger.module';

@Module({
  imports: [
    RepositoryModule,
    ZonesModule,
    FloorModule,
    SpacesModule,
    SubSpaceModule,
    ConsoleLoggerModule,
  ],
  controllers: [
    PostLockSlotController,
    GetLockSlotListController,
    GetLockSlotListByInfrastructureController,
    GetLockSlotController,
    DeleteLockSlotController,
    PutLockSlotController,
  ],
  providers: [
    PostLockSlotUseCase,
    GetLockSlotListUseCase,
    GetLockSlotListByInfrastructureUseCase,
    GetLockSlotUseCase,
    DeleteLockSlotUseCase,
    PutLockSlotUseCase,
  ],
  exports: [
    PostLockSlotUseCase,
    GetLockSlotListUseCase,
    GetLockSlotListByInfrastructureUseCase,
    GetLockSlotUseCase,
    DeleteLockSlotUseCase,
    PutLockSlotUseCase,
  ],
})
export class LockSlotModule {}
