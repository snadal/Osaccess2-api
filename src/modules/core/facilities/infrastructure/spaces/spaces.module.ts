import { forwardRef, Module } from '@nestjs/common';
import { FloorsModule } from 'src/modules/core/facilities/infrastructure/floors/floors.module';
import { CreateSpaceController } from 'src/modules/core/facilities/infrastructure/spaces/use-cases/create-space/create-space.controller';
import { CreateSpaceUseCase } from 'src/modules/core/facilities/infrastructure/spaces/use-cases/create-space/create-space.use-case';
import { DeleteSpaceController } from 'src/modules/core/facilities/infrastructure/spaces/use-cases/delete-space/delete-space.controller';
import { DeleteSpaceUseCase } from 'src/modules/core/facilities/infrastructure/spaces/use-cases/delete-space/delete-space.use-case';
import { GetSpaceController } from 'src/modules/core/facilities/infrastructure/spaces/use-cases/get-space/get-space.controller';
import { GetSpaceUseCase } from 'src/modules/core/facilities/infrastructure/spaces/use-cases/get-space/get-space.use-case';
import { ListSpacesController } from 'src/modules/core/facilities/infrastructure/spaces/use-cases/list-spaces/list-spaces.controller';
import { ListSpacesUseCase } from 'src/modules/core/facilities/infrastructure/spaces/use-cases/list-spaces/list-spaces.use-case';
import { UpdateSpaceController } from 'src/modules/core/facilities/infrastructure/spaces/use-cases/update-space/update-space.controller';
import { UpdateSpaceUseCase } from 'src/modules/core/facilities/infrastructure/spaces/use-cases/update-space/update-space.use-case';
import { SubSpacesModule } from 'src/modules/core/facilities/infrastructure/sub-spaces/sub-spaces.module';
import { RepositoryModule } from 'src/modules/repository/repository.module';
import { ConsoleLoggerModule } from 'src/shared/logging/console-logger/console-logger.module';

@Module({
  imports: [
    RepositoryModule,
    forwardRef(() => FloorsModule),
    forwardRef(() => SubSpacesModule),
    ConsoleLoggerModule,
  ],
  controllers: [
    CreateSpaceController,
    GetSpaceController,
    ListSpacesController,
    UpdateSpaceController,
    DeleteSpaceController,
  ],
  providers: [
    CreateSpaceUseCase,
    GetSpaceUseCase,
    ListSpacesUseCase,
    UpdateSpaceUseCase,
    DeleteSpaceUseCase,
  ],
  exports: [
    CreateSpaceUseCase,
    GetSpaceUseCase,
    ListSpacesUseCase,
    UpdateSpaceUseCase,
    DeleteSpaceUseCase,
  ],
})
export class SpacesModule {}
