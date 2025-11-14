import { Module } from '@nestjs/common';
import { FloorsModule } from 'src/modules/core/floors/floors.module';
import { SpacesModule } from 'src/modules/core/spaces/spaces.module';
import { SubSpacesModule } from 'src/modules/core/sub-spaces/sub-spaces.module';
import { ZonesModule } from 'src/modules/core/zones/zones.module';
import { RepositoryModule } from 'src/modules/repository/repository.module';
import { ConsoleLoggerModule } from 'src/shared/logging/console-logger/console-logger.module';

import { CreateLockSlotController } from './use-cases/create-lock-slot/create-lock-slot.controller';
import { CreateLockSlotUseCase } from './use-cases/create-lock-slot/create-lock-slot.use-case';
import { DeleteLockSlotController } from './use-cases/delete-lock-slot/delete-lock-slot.controller';
import { DeleteLockSlotUseCase } from './use-cases/delete-lock-slot/delete-lock-slot.use-case';
import { GetLockSlotController } from './use-cases/get-lock-slot/get-lock-slot.controller';
import { GetLockSlotUseCase } from './use-cases/get-lock-slot/get-lock-slot.use-case';
import { ListLockSlotsController } from './use-cases/list-lock-slots/list-lock-slots.controller';
import { ListLockSlotsUseCase } from './use-cases/list-lock-slots/list-lock-slots.use-case';
import { UpdateLockSlotController } from './use-cases/update-lock-slot/update-lock-slot.controller';
import { UpdateLockSlotUseCase } from './use-cases/update-lock-slot/update-lock-slot.use-case';

@Module({
  imports: [
    RepositoryModule,
    ZonesModule,
    FloorsModule,
    SpacesModule,
    SubSpacesModule,
    ConsoleLoggerModule,
  ],
  controllers: [
    CreateLockSlotController,
    GetLockSlotController,
    ListLockSlotsController,
    UpdateLockSlotController,
    DeleteLockSlotController,
  ],
  providers: [
    CreateLockSlotUseCase,
    GetLockSlotUseCase,
    ListLockSlotsUseCase,
    UpdateLockSlotUseCase,
    DeleteLockSlotUseCase,
  ],
  exports: [
    CreateLockSlotUseCase,
    GetLockSlotUseCase,
    ListLockSlotsUseCase,
    UpdateLockSlotUseCase,
    DeleteLockSlotUseCase,
  ],
})
export class LockSlotsModule {}
