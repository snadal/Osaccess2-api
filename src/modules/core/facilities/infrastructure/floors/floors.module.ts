import { forwardRef, Module } from '@nestjs/common';
import { BuildingsModule } from 'src/modules/core/facilities/infrastructure/buildings/buildings.module';
import { CreateFloorController } from 'src/modules/core/facilities/infrastructure/floors/use-cases/create-floor/create-floor.controller';
import { CreateFloorUseCase } from 'src/modules/core/facilities/infrastructure/floors/use-cases/create-floor/create-floor.use-case';
import { DeleteFloorController } from 'src/modules/core/facilities/infrastructure/floors/use-cases/delete-floor/delete-floor.controller';
import { DeleteFloorUseCase } from 'src/modules/core/facilities/infrastructure/floors/use-cases/delete-floor/delete-floor.use-case';
import { GetFloorController } from 'src/modules/core/facilities/infrastructure/floors/use-cases/get-floor/get-floor.controller';
import { GetFloorUseCase } from 'src/modules/core/facilities/infrastructure/floors/use-cases/get-floor/get-floor.use-case';
import { ListFloorsController } from 'src/modules/core/facilities/infrastructure/floors/use-cases/list-floors/list-floors.controller';
import { ListFloorsUseCase } from 'src/modules/core/facilities/infrastructure/floors/use-cases/list-floors/list-floors.use-case';
import { UpdateFloorController } from 'src/modules/core/facilities/infrastructure/floors/use-cases/update-floor/update-floor.controller';
import { UpdateFloorUseCase } from 'src/modules/core/facilities/infrastructure/floors/use-cases/update-floor/update-floor.use-case';
import { SpacesModule } from 'src/modules/core/facilities/infrastructure/spaces/spaces.module';
import { RepositoryModule } from 'src/modules/repository/repository.module';
import { ConsoleLoggerModule } from 'src/shared/logging/console-logger/console-logger.module';

@Module({
  imports: [
    RepositoryModule,
    ConsoleLoggerModule,
    forwardRef(() => BuildingsModule),
    forwardRef(() => SpacesModule),
  ],
  controllers: [
    CreateFloorController,
    GetFloorController,
    ListFloorsController,
    UpdateFloorController,
    DeleteFloorController,
  ],
  providers: [
    CreateFloorUseCase,
    GetFloorUseCase,
    ListFloorsUseCase,
    UpdateFloorUseCase,
    DeleteFloorUseCase,
  ],
  exports: [
    CreateFloorUseCase,
    GetFloorUseCase,
    ListFloorsUseCase,
    UpdateFloorUseCase,
    DeleteFloorUseCase,
  ],
})
export class FloorsModule {}
