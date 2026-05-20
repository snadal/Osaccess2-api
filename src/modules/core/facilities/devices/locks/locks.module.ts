import { forwardRef, Module } from '@nestjs/common';
import { GatewaysModule } from 'src/modules/core/facilities/devices/gateways/gateways.module';
import { CreateLockController } from 'src/modules/core/facilities/devices/locks/use-cases/create-lock/create-lock.controller';
import { CreateLockUseCase } from 'src/modules/core/facilities/devices/locks/use-cases/create-lock/create-lock.use-case';
import { DeleteLockController } from 'src/modules/core/facilities/devices/locks/use-cases/delete-lock/delete-lock.controller';
import { DeleteLockUseCase } from 'src/modules/core/facilities/devices/locks/use-cases/delete-lock/delete-lock.use-case';
import { GetLockController } from 'src/modules/core/facilities/devices/locks/use-cases/get-lock/get-lock.controller';
import { GetLockUseCase } from 'src/modules/core/facilities/devices/locks/use-cases/get-lock/get-lock.use-case';
import { GetLockParamsController } from 'src/modules/core/facilities/devices/locks/use-cases/get-lock-params/get-lock-params.controller';
import { GetLockParamsUseCase } from 'src/modules/core/facilities/devices/locks/use-cases/get-lock-params/get-lock-params.use-case';
import { ListLocksController } from 'src/modules/core/facilities/devices/locks/use-cases/list-locks/list-locks.controller';
import { ListLocksUseCase } from 'src/modules/core/facilities/devices/locks/use-cases/list-locks/list-locks.use-case';
import { MarkLockInitializationController } from 'src/modules/core/facilities/devices/locks/use-cases/mark-lock-initialization/mark-lock-initialization.controller';
import { MarkLockInitializationUseCase } from 'src/modules/core/facilities/devices/locks/use-cases/mark-lock-initialization/mark-lock-initialization.use-case';
import { SyncLockController } from 'src/modules/core/facilities/devices/locks/use-cases/sync-lock/sync-lock.controller';
import { SyncLockUseCase } from 'src/modules/core/facilities/devices/locks/use-cases/sync-lock/sync-lock.use-case';
import { SyncLockOmnilockController } from 'src/modules/core/facilities/devices/locks/use-cases/sync-lock-omnilock/sync-lock-omnilock.controller';
import { SyncLockOmnilockUseCase } from 'src/modules/core/facilities/devices/locks/use-cases/sync-lock-omnilock/sync-lock-omnilock.use-case';
import { SyncLocksOmnilockController } from 'src/modules/core/facilities/devices/locks/use-cases/sync-locks-omnilock/sync-locks-omnilock.controller';
import { SyncLocksOmnilockUseCase } from 'src/modules/core/facilities/devices/locks/use-cases/sync-locks-omnilock/sync-locks-omnilock.use-case';
import { UpdateLockController } from 'src/modules/core/facilities/devices/locks/use-cases/update-lock/update-lock.controller';
import { UpdateLockUseCase } from 'src/modules/core/facilities/devices/locks/use-cases/update-lock/update-lock.use-case';
import { BuildingsModule } from 'src/modules/core/facilities/infrastructure/buildings/buildings.module';
import { FloorsModule } from 'src/modules/core/facilities/infrastructure/floors/floors.module';
import { LockSlotsModule } from 'src/modules/core/facilities/infrastructure/lock-slots/lock-slots.module';
import { OmnilockModule } from 'src/modules/integrations/omnilock/omnilock.module';
import { RepositoryModule } from 'src/modules/repository/repository.module';
import { ConsoleLoggerModule } from 'src/shared/logging/console-logger/console-logger.module';

import { LockOmnilockSyncService } from './services/lock-omnilock-sync.service';

@Module({
  imports: [
    RepositoryModule,
    forwardRef(() => FloorsModule),
    forwardRef(() => BuildingsModule),
    forwardRef(() => LockSlotsModule),
    forwardRef(() => GatewaysModule),
    ConsoleLoggerModule,
    OmnilockModule,
  ],
  controllers: [
    CreateLockController,
    GetLockParamsController,
    GetLockController,
    ListLocksController,
    UpdateLockController,
    DeleteLockController,
    MarkLockInitializationController,
    SyncLockController,
    SyncLockOmnilockController,
    SyncLocksOmnilockController,
  ],
  providers: [
    LockOmnilockSyncService,
    CreateLockUseCase,
    GetLockParamsUseCase,
    GetLockUseCase,
    ListLocksUseCase,
    UpdateLockUseCase,
    DeleteLockUseCase,
    MarkLockInitializationUseCase,
    SyncLockUseCase,
    SyncLockOmnilockUseCase,
    SyncLocksOmnilockUseCase,
  ],
  exports: [
    CreateLockUseCase,
    GetLockParamsUseCase,
    GetLockUseCase,
    ListLocksUseCase,
    UpdateLockUseCase,
    DeleteLockUseCase,
    MarkLockInitializationUseCase,
    SyncLockUseCase,
    SyncLockOmnilockUseCase,
    SyncLocksOmnilockUseCase,
  ],
})
export class LocksModule {}
