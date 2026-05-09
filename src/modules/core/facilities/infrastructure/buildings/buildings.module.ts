import { forwardRef, Module } from '@nestjs/common';
import { CreateBuildingController } from 'src/modules/core/facilities/infrastructure/buildings/use-cases/create-building/create-building.controller';
import { CreateBuildingUseCase } from 'src/modules/core/facilities/infrastructure/buildings/use-cases/create-building/create-building.use-case';
import { DeleteBuildingController } from 'src/modules/core/facilities/infrastructure/buildings/use-cases/delete-building/delete-building.controller';
import { DeleteBuildingUseCase } from 'src/modules/core/facilities/infrastructure/buildings/use-cases/delete-building/delete-building.use-case';
import { GetBuildingController } from 'src/modules/core/facilities/infrastructure/buildings/use-cases/get-building/get-building.controller';
import { GetBuildingUseCase } from 'src/modules/core/facilities/infrastructure/buildings/use-cases/get-building/get-building.use-case';
import { ListBuildingsController } from 'src/modules/core/facilities/infrastructure/buildings/use-cases/list-buildings/list-buildings.controller';
import { ListBuildingsUseCase } from 'src/modules/core/facilities/infrastructure/buildings/use-cases/list-buildings/list-buildings.use-case';
import { UpdateBuildingController } from 'src/modules/core/facilities/infrastructure/buildings/use-cases/update-building/update-building.controller';
import { UpdateBuildingUseCase } from 'src/modules/core/facilities/infrastructure/buildings/use-cases/update-building/update-building.use-case';
import { FloorsModule } from 'src/modules/core/facilities/infrastructure/floors/floors.module';
import { RepositoryModule } from 'src/modules/repository/repository.module';
import { ConsoleLoggerModule } from 'src/shared/logging/console-logger/console-logger.module';

@Module({
  imports: [
    RepositoryModule,
    ConsoleLoggerModule,
    forwardRef(() => FloorsModule),
  ],
  controllers: [
    CreateBuildingController,
    GetBuildingController,
    ListBuildingsController,
    UpdateBuildingController,
    DeleteBuildingController,
  ],
  providers: [
    CreateBuildingUseCase,
    GetBuildingUseCase,
    ListBuildingsUseCase,
    UpdateBuildingUseCase,
    DeleteBuildingUseCase,
  ],
  exports: [
    CreateBuildingUseCase,
    GetBuildingUseCase,
    ListBuildingsUseCase,
    UpdateBuildingUseCase,
    DeleteBuildingUseCase,
  ],
})
export class BuildingsModule {}
