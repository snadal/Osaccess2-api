import { Module } from '@nestjs/common';
import { DeleteZoneController } from 'src/modules/core/zone/commands/delete-zone/delete-zone.controller';
import { DeleteZoneUseCase } from 'src/modules/core/zone/commands/delete-zone/delete-zone.use-case';
import { PostZoneController } from 'src/modules/core/zone/commands/post-zone/post-zone.controller';
import { PostZoneUseCase } from 'src/modules/core/zone/commands/post-zone/post-zone.use-case';
import { PutZoneController } from 'src/modules/core/zone/commands/put-zone/put-zone.controller';
import { PutZoneUseCase } from 'src/modules/core/zone/commands/put-zone/put-zone.use-case';
import { GetZoneController } from 'src/modules/core/zone/queries/get-zone/get-zone.controller';
import { GetZoneUseCase } from 'src/modules/core/zone/queries/get-zone/get-zone.use-case';
import { GetZoneListController } from 'src/modules/core/zone/queries/get-zone-list/get-zone-list.controller';
import { GetZoneListUseCase } from 'src/modules/core/zone/queries/get-zone-list/get-zone-list.use-case';
import { RepositoryModule } from 'src/modules/repository/repository.module';
import { ConsoleLoggerModule } from 'src/shared/logging/console-logger/console-logger.module';

@Module({
  imports: [RepositoryModule, ConsoleLoggerModule],
  controllers: [
    PostZoneController,
    GetZoneController,
    GetZoneListController,
    DeleteZoneController,
    PutZoneController,
  ],
  providers: [
    PostZoneUseCase,
    GetZoneUseCase,
    GetZoneListUseCase,
    DeleteZoneUseCase,
    PutZoneUseCase,
  ],
  exports: [
    PostZoneUseCase,
    GetZoneUseCase,
    GetZoneListUseCase,
    DeleteZoneUseCase,
    PutZoneUseCase,
  ],
})
export class ZoneModule {}
