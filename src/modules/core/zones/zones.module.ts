import { forwardRef, Module } from '@nestjs/common';
import { FloorsModule } from 'src/modules/core/floors/floors.module';
import { CreateZoneController } from 'src/modules/core/zones/use-cases/create-zone/create-zone.controller';
import { CreateZoneUseCase } from 'src/modules/core/zones/use-cases/create-zone/create-zone.use-case';
import { DeleteZoneController } from 'src/modules/core/zones/use-cases/delete-zone/delete-zone.controller';
import { DeleteZoneUseCase } from 'src/modules/core/zones/use-cases/delete-zone/delete-zone.use-case';
import { GetZoneController } from 'src/modules/core/zones/use-cases/get-zone/get-zone.controller';
import { GetZoneUseCase } from 'src/modules/core/zones/use-cases/get-zone/get-zone.use-case';
import { ListZonesController } from 'src/modules/core/zones/use-cases/list-zones/list-zones.controller';
import { ListZonesUseCase } from 'src/modules/core/zones/use-cases/list-zones/list-zones.use-case';
import { UpdateZoneController } from 'src/modules/core/zones/use-cases/update-zone/update-zone.controller';
import { UpdateZoneUseCase } from 'src/modules/core/zones/use-cases/update-zone/update-zone.use-case';
import { RepositoryModule } from 'src/modules/repository/repository.module';
import { ConsoleLoggerModule } from 'src/shared/logging/console-logger/console-logger.module';

@Module({
  imports: [
    RepositoryModule,
    ConsoleLoggerModule,
    forwardRef(() => FloorsModule),
  ],
  controllers: [
    CreateZoneController,
    GetZoneController,
    ListZonesController,
    UpdateZoneController,
    DeleteZoneController,
  ],
  providers: [
    CreateZoneUseCase,
    GetZoneUseCase,
    ListZonesUseCase,
    UpdateZoneUseCase,
    DeleteZoneUseCase,
  ],
  exports: [
    CreateZoneUseCase,
    GetZoneUseCase,
    ListZonesUseCase,
    UpdateZoneUseCase,
    DeleteZoneUseCase,
  ],
})
export class ZonesModule {}
