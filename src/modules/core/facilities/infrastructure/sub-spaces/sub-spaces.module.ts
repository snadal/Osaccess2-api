import { forwardRef, Module } from '@nestjs/common';
import { LockSlotsModule } from 'src/modules/core/facilities/infrastructure/lock-slots/lock-slots.module';
import { SpacesModule } from 'src/modules/core/facilities/infrastructure/spaces/spaces.module';
import { RepositoryModule } from 'src/modules/repository/repository.module';
import { ConsoleLoggerModule } from 'src/shared/logging/console-logger/console-logger.module';

import { CreateSubSpaceController } from './use-cases/create-sub-space/create-sub-space.controller';
import { CreateSubSpaceUseCase } from './use-cases/create-sub-space/create-sub-space.use-case';
import { DeleteSubSpaceController } from './use-cases/delete-sub-space/delete-sub-space.controller';
import { DeleteSubSpaceUseCase } from './use-cases/delete-sub-space/delete-sub-space.use-case';
import { GetSubSpaceController } from './use-cases/get-sub-space/get-sub-space.controller';
import { GetSubSpaceUseCase } from './use-cases/get-sub-space/get-sub-space.use-case';
import { ListSubSpacesController } from './use-cases/list-sub-spaces/list-sub-spaces.controller';
import { ListSubSpacesUseCase } from './use-cases/list-sub-spaces/list-sub-spaces.use-case';
import { UpdateSubSpaceController } from './use-cases/update-sub-space/update-sub-space.controller';
import { UpdateSubSpaceUseCase } from './use-cases/update-sub-space/update-sub-space.use-case';

@Module({
  imports: [
    RepositoryModule,
    forwardRef(() => SpacesModule),
    forwardRef(() => LockSlotsModule),
    ConsoleLoggerModule,
  ],
  controllers: [
    CreateSubSpaceController,
    GetSubSpaceController,
    ListSubSpacesController,
    UpdateSubSpaceController,
    DeleteSubSpaceController,
  ],
  providers: [
    CreateSubSpaceUseCase,
    GetSubSpaceUseCase,
    ListSubSpacesUseCase,
    UpdateSubSpaceUseCase,
    DeleteSubSpaceUseCase,
  ],
  exports: [
    CreateSubSpaceUseCase,
    GetSubSpaceUseCase,
    ListSubSpacesUseCase,
    UpdateSubSpaceUseCase,
    DeleteSubSpaceUseCase,
  ],
})
export class SubSpacesModule {}
