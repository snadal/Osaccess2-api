import { Module } from '@nestjs/common';
import { RepositoryModule } from 'src/modules/repository/repository.module';
import { LogModule } from '../log/log.module';
import { PostZoneController } from './commands/post-zone/post-zone.controller';
import { GetZoneController } from './queries/get-zone/get-zone.controller';
import { PostZoneUseCase } from './commands/post-zone/post-zone.use-case';
import { GetZoneUseCase } from './queries/get-zone/get-zone.use-case';
import { GetZoneListController } from './queries/get-zone-list/get-zone-list.controller';
import { GetZoneListUseCase } from './queries/get-zone-list/get-zone-list.use-case';
import { DeleteZoneUseCase } from './commands/delete-zone/delete-zone.use-case';
import { DeleteZoneController } from './commands/delete-zone/delete-zone.controller';
import { PutZoneUseCase } from './commands/put-zone/put-zone.use-case';
import { PutZoneController } from './commands/put-zone/put-zone.controller';

@Module({
  imports: [RepositoryModule, LogModule],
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
