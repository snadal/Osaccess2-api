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
import { PullLockStatusFromOmnilockController } from 'src/modules/core/facilities/devices/locks/use-cases/pull-lock-status-from-omnilock/pull-lock-status-from-omnilock.controller';
import { PullLockStatusFromOmnilockUseCase } from 'src/modules/core/facilities/devices/locks/use-cases/pull-lock-status-from-omnilock/pull-lock-status-from-omnilock.use-case';
import { PullLocksStatusFromOmnilockController } from 'src/modules/core/facilities/devices/locks/use-cases/pull-locks-status-from-omnilock/pull-locks-status-from-omnilock.controller';
import { PullLocksStatusFromOmnilockUseCase } from 'src/modules/core/facilities/devices/locks/use-cases/pull-locks-status-from-omnilock/pull-locks-status-from-omnilock.use-case';
import { ReconcileLocksWithOmnilockController } from 'src/modules/core/facilities/devices/locks/use-cases/reconcile-locks-with-omnilock/reconcile-locks-with-omnilock.controller';
import { ReconcileLocksWithOmnilockUseCase } from 'src/modules/core/facilities/devices/locks/use-cases/reconcile-locks-with-omnilock/reconcile-locks-with-omnilock.use-case';
import { UpdateLockController } from 'src/modules/core/facilities/devices/locks/use-cases/update-lock/update-lock.controller';
import { UpdateLockUseCase } from 'src/modules/core/facilities/devices/locks/use-cases/update-lock/update-lock.use-case';
import { BuildingsModule } from 'src/modules/core/facilities/infrastructure/buildings/buildings.module';
import { FloorsModule } from 'src/modules/core/facilities/infrastructure/floors/floors.module';
import { LockSlotsModule } from 'src/modules/core/facilities/infrastructure/lock-slots/lock-slots.module';
import { SettingsModule } from 'src/modules/core/organization/settings/settings.module';
import { OmnilockModule } from 'src/modules/integrations/omnilock/omnilock.module';
import { RepositoryModule } from 'src/modules/repository/repository.module';
import { ConsoleLoggerModule } from 'src/shared/logging/console-logger/console-logger.module';

import { LockOmnilockPullStatusService } from './services/lock-omnilock-pull-status.service';
import { LocksReconcileOnListThrottleService } from './services/locks-reconcile-on-list-throttle.service';

@Module({
  imports: [
    RepositoryModule,
    forwardRef(() => FloorsModule),
    forwardRef(() => BuildingsModule),
    forwardRef(() => LockSlotsModule),
    forwardRef(() => GatewaysModule),
    ConsoleLoggerModule,
    OmnilockModule,
    SettingsModule,
  ],
  controllers: [
    CreateLockController,
    GetLockParamsController,
    GetLockController,
    ListLocksController,
    UpdateLockController,
    DeleteLockController,
    MarkLockInitializationController,
    PullLockStatusFromOmnilockController,
    PullLocksStatusFromOmnilockController,
    ReconcileLocksWithOmnilockController,
  ],
  providers: [
    LockOmnilockPullStatusService,
    LocksReconcileOnListThrottleService,
    CreateLockUseCase,
    GetLockParamsUseCase,
    GetLockUseCase,
    ListLocksUseCase,
    UpdateLockUseCase,
    DeleteLockUseCase,
    MarkLockInitializationUseCase,
    PullLockStatusFromOmnilockUseCase,
    PullLocksStatusFromOmnilockUseCase,
    ReconcileLocksWithOmnilockUseCase,
  ],
  exports: [
    LockOmnilockPullStatusService,
    CreateLockUseCase,
    GetLockParamsUseCase,
    GetLockUseCase,
    ListLocksUseCase,
    UpdateLockUseCase,
    DeleteLockUseCase,
    MarkLockInitializationUseCase,
    PullLockStatusFromOmnilockUseCase,
    PullLocksStatusFromOmnilockUseCase,
    ReconcileLocksWithOmnilockUseCase,
  ],
})
export class LocksModule {}
