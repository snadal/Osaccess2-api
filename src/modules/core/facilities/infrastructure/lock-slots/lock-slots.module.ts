import { forwardRef, Module } from '@nestjs/common';
import { LocksModule } from 'src/modules/core/facilities/devices/locks/locks.module';
import { BuildingsModule } from 'src/modules/core/facilities/infrastructure/buildings/buildings.module';
import { FloorsModule } from 'src/modules/core/facilities/infrastructure/floors/floors.module';
import { SpacesModule } from 'src/modules/core/facilities/infrastructure/spaces/spaces.module';
import { SubSpacesModule } from 'src/modules/core/facilities/infrastructure/sub-spaces/sub-spaces.module';
import { UsersModule } from 'src/modules/core/iam/users/users.module';
import { OmnilockModule } from 'src/modules/integrations/omnilock/omnilock.module';
import { RepositoryModule } from 'src/modules/repository/repository.module';
import { ConsoleLoggerModule } from 'src/shared/logging/console-logger/console-logger.module';

import { CreateLockSlotController } from './use-cases/create-lock-slot/create-lock-slot.controller';
import { CreateLockSlotUseCase } from './use-cases/create-lock-slot/create-lock-slot.use-case';
import { DeleteLockSlotController } from './use-cases/delete-lock-slot/delete-lock-slot.controller';
import { DeleteLockSlotUseCase } from './use-cases/delete-lock-slot/delete-lock-slot.use-case';
import { RemoteOpeningLockSlotController } from './use-cases/execute-lock-slot-remote-opening/execute-lock-slot-remote-opening.controller';
import { ExecuteLockSlotRemoteOpeningUseCase } from './use-cases/execute-lock-slot-remote-opening/execute-lock-slot-remote-opening.use-case';
import { GetLockSlotController } from './use-cases/get-lock-slot/get-lock-slot.controller';
import { GetLockSlotUseCase } from './use-cases/get-lock-slot/get-lock-slot.use-case';
import { ListLockSlotsController } from './use-cases/list-lock-slots/list-lock-slots.controller';
import { ListLockSlotsUseCase } from './use-cases/list-lock-slots/list-lock-slots.use-case';
import { PushLockSlotNameToOmnilockController } from './use-cases/push-lock-slot-name-to-omnilock/push-lock-slot-name-to-omnilock.controller';
import { PushLockSlotNameToOmnilockUseCase } from './use-cases/push-lock-slot-name-to-omnilock/push-lock-slot-name-to-omnilock.use-case';
import { PushLockSlotsNameToOmnilockController } from './use-cases/push-lock-slots-name-to-omnilock/push-lock-slots-name-to-omnilock.controller';
import { PushLockSlotsNameToOmnilockUseCase } from './use-cases/push-lock-slots-name-to-omnilock/push-lock-slots-name-to-omnilock.use-case';
import { ReconcileLockSlotLockRelationUseCase } from './use-cases/reconcile-lock-slot-lock-relation/reconcile-lock-slot-lock-relation.use-case';
import { UnlinkLockSlotLockController } from './use-cases/unlink-lock-slot-lock/unlink-lock-slot-lock.controller';
import { UnlinkLockSlotLockUseCase } from './use-cases/unlink-lock-slot-lock/unlink-lock-slot-lock.use-case';
import { UpdateLockSlotController } from './use-cases/update-lock-slot/update-lock-slot.controller';
import { UpdateLockSlotUseCase } from './use-cases/update-lock-slot/update-lock-slot.use-case';

@Module({
  imports: [
    RepositoryModule,
    UsersModule,
    OmnilockModule,
    ConsoleLoggerModule,
    forwardRef(() => BuildingsModule),
    forwardRef(() => FloorsModule),
    forwardRef(() => SpacesModule),
    forwardRef(() => SubSpacesModule),
    forwardRef(() => LocksModule),
  ],
  controllers: [
    CreateLockSlotController,
    GetLockSlotController,
    ListLockSlotsController,
    UpdateLockSlotController,
    DeleteLockSlotController,
    UnlinkLockSlotLockController,
    RemoteOpeningLockSlotController,
    PushLockSlotNameToOmnilockController,
    PushLockSlotsNameToOmnilockController,
  ],
  providers: [
    ReconcileLockSlotLockRelationUseCase,
    CreateLockSlotUseCase,
    GetLockSlotUseCase,
    ListLockSlotsUseCase,
    UpdateLockSlotUseCase,
    DeleteLockSlotUseCase,
    UnlinkLockSlotLockUseCase,
    ExecuteLockSlotRemoteOpeningUseCase,
    PushLockSlotNameToOmnilockUseCase,
    PushLockSlotsNameToOmnilockUseCase,
  ],
  exports: [
    ReconcileLockSlotLockRelationUseCase,
    CreateLockSlotUseCase,
    GetLockSlotUseCase,
    ListLockSlotsUseCase,
    UpdateLockSlotUseCase,
    DeleteLockSlotUseCase,
    UnlinkLockSlotLockUseCase,
    ExecuteLockSlotRemoteOpeningUseCase,
    PushLockSlotNameToOmnilockUseCase,
    PushLockSlotsNameToOmnilockUseCase,
  ],
})
export class LockSlotsModule {}
