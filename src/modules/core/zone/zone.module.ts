import { Module } from '@nestjs/common';
import { RepositoryModule } from '../repository/repository.module';
import { LogModule } from '../log/log.module';
import { PostZoneController } from './commands/post-zone/post-zone.controller';
import { GetZoneController } from './queries/get-zone/get-zone.controller';
import { PostZoneUseCase } from './commands/post-zone/post-zone.use-case';
import { GetZoneUseCase } from './queries/get-zone/get-zone.use-case';
import { GetZoneListController } from './queries/get-zone-list/get-zone-list.controller';
import { GetZoneListUseCase } from './queries/get-zone-list/get-zone-list.use-case';
import { DeleteZoneUseCase } from './commands/delete-zone/delete-zone.use-case';
import { DeleteZoneController } from './commands/delete-zone/delete-zone.controller';

@Module({
  imports: [RepositoryModule, LogModule],
  controllers: [
    PostZoneController,
    GetZoneController,
    GetZoneListController,
    DeleteZoneController,
  ],
  providers: [
    PostZoneUseCase,
    GetZoneUseCase,
    GetZoneListUseCase,
    DeleteZoneUseCase,
  ],
  exports: [
    PostZoneUseCase,
    GetZoneUseCase,
    GetZoneListUseCase,
    DeleteZoneUseCase,
  ],
})
export class ZoneModule {}
