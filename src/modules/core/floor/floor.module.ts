import { Module } from '@nestjs/common';
import { RepositoryModule } from 'src/modules/repository/repository.module';
import { LogModule } from '../log/log.module';
import { ZoneModule } from '../zone/zone.module';
import { GetFloorUseCase } from './queries/get-floor/get-floor.use-case';
import { PostFloorController } from './commands/post-floor/post-floor.controller';
import { GetFloorController } from './queries/get-floor/get-floor.controller';
import { PostFloorUseCase } from './commands/post-floor/post-floor.use-case';
import { DeleteFloorController } from './commands/delete-floor/delete-floor.controller';
import { DeleteFloorUseCase } from './commands/delete-floor/delete-floor.use-case';
import { GetFloorListController } from './queries/get-floor-list/get-floor-list.controller';
import { GetFloorListUseCase } from './queries/get-floor-list/get-floor-list.use-case';
import { PutFloorController } from './commands/put-floor/put-floor.controller';
import { PutFloorUseCase } from './commands/put-floor/put-floor.use-case';

@Module({
  imports: [RepositoryModule, LogModule, ZoneModule],
  controllers: [
    PostFloorController,
    GetFloorController,
    DeleteFloorController,
    GetFloorListController,
    PutFloorController,
  ],
  providers: [
    PostFloorUseCase,
    GetFloorUseCase,
    DeleteFloorUseCase,
    GetFloorListUseCase,
    PutFloorUseCase,
  ],
  exports: [
    PostFloorUseCase,
    GetFloorUseCase,
    DeleteFloorUseCase,
    GetFloorListUseCase,
    PutFloorUseCase,
  ],
})
export class FloorModule {}
