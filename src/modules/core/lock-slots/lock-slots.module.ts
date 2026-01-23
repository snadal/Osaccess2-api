import { forwardRef, Module } from '@nestjs/common';
import { FloorsModule } from 'src/modules/core/floors/floors.module';
import { LocksModule } from 'src/modules/core/locks/locks.module';
import { SpacesModule } from 'src/modules/core/spaces/spaces.module';
import { SubSpacesModule } from 'src/modules/core/sub-spaces/sub-spaces.module';
import { UsersModule } from 'src/modules/core/users/users.module';
import { ZonesModule } from 'src/modules/core/zones/zones.module';
import { OmnilockModule } from 'src/modules/integrations/omnilock/omnilock.module';
import { RepositoryModule } from 'src/modules/repository/repository.module';
import { ConsoleLoggerModule } from 'src/shared/logging/console-logger/console-logger.module';

import { RemoteOpeningLockSlotController } from './models/execute-lock-slot-remote-opening/execute-lock-slot-remote-opening.controller';
import { ExecuteLockSlotRemoteOpeningUseCase } from './models/execute-lock-slot-remote-opening/execute-lock-slot-remote-opening.use-case';
import { CreateLockSlotController } from './use-cases/create-lock-slot/create-lock-slot.controller';
import { CreateLockSlotUseCase } from './use-cases/create-lock-slot/create-lock-slot.use-case';
import { DeleteLockSlotController } from './use-cases/delete-lock-slot/delete-lock-slot.controller';
import { DeleteLockSlotUseCase } from './use-cases/delete-lock-slot/delete-lock-slot.use-case';
import { GetLockSlotController } from './use-cases/get-lock-slot/get-lock-slot.controller';
import { GetLockSlotUseCase } from './use-cases/get-lock-slot/get-lock-slot.use-case';
import { ListLockSlotsController } from './use-cases/list-lock-slots/list-lock-slots.controller';
import { ListLockSlotsUseCase } from './use-cases/list-lock-slots/list-lock-slots.use-case';
import { UnlinkLockSlotLockController } from './use-cases/unlink-lock-slot-lock/unlink-lock-slot-lock.controller';
import { UnlinkLockSlotLockUseCase } from './use-cases/unlink-lock-slot-lock/unlink-lock-slot-lock.use-case';
import { UpdateLockSlotController } from './use-cases/update-lock-slot/update-lock-slot.controller';
import { UpdateLockSlotUseCase } from './use-cases/update-lock-slot/update-lock-slot.use-case';

@Module({
  imports: [
    RepositoryModule,
    ZonesModule,
    FloorsModule,
    SpacesModule,
    SubSpacesModule,
    UsersModule,
    OmnilockModule,
    forwardRef(() => ZonesModule),
    forwardRef(() => FloorsModule),
    forwardRef(() => SpacesModule),
    forwardRef(() => SubSpacesModule),
    forwardRef(() => LocksModule),
    ConsoleLoggerModule,
  ],
  controllers: [
    CreateLockSlotController,
    GetLockSlotController,
    ListLockSlotsController,
    UpdateLockSlotController,
    DeleteLockSlotController,
    UnlinkLockSlotLockController,
    RemoteOpeningLockSlotController,
  ],
  providers: [
    CreateLockSlotUseCase,
    GetLockSlotUseCase,
    ListLockSlotsUseCase,
    UpdateLockSlotUseCase,
    DeleteLockSlotUseCase,
    UnlinkLockSlotLockUseCase,
    ExecuteLockSlotRemoteOpeningUseCase,
  ],
  exports: [
    CreateLockSlotUseCase,
    GetLockSlotUseCase,
    ListLockSlotsUseCase,
    UpdateLockSlotUseCase,
    DeleteLockSlotUseCase,
    UnlinkLockSlotLockUseCase,
    ExecuteLockSlotRemoteOpeningUseCase,
  ],
})
export class LockSlotsModule {}
