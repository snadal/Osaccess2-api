import { Module } from '@nestjs/common';
import { DeleteFloorController } from 'src/modules/core/floor/commands/delete-floor/delete-floor.controller';
import { DeleteFloorUseCase } from 'src/modules/core/floor/commands/delete-floor/delete-floor.use-case';
import { PostFloorController } from 'src/modules/core/floor/commands/post-floor/post-floor.controller';
import { PostFloorUseCase } from 'src/modules/core/floor/commands/post-floor/post-floor.use-case';
import { PutFloorController } from 'src/modules/core/floor/commands/put-floor/put-floor.controller';
import { PutFloorUseCase } from 'src/modules/core/floor/commands/put-floor/put-floor.use-case';
import { GetFloorController } from 'src/modules/core/floor/queries/get-floor/get-floor.controller';
import { GetFloorUseCase } from 'src/modules/core/floor/queries/get-floor/get-floor.use-case';
import { GetFloorListController } from 'src/modules/core/floor/queries/get-floor-list/get-floor-list.controller';
import { GetFloorListUseCase } from 'src/modules/core/floor/queries/get-floor-list/get-floor-list.use-case';
import { ZonesModule } from 'src/modules/core/zones/zones.module';
import { RepositoryModule } from 'src/modules/repository/repository.module';
import { ConsoleLoggerModule } from 'src/shared/logging/console-logger/console-logger.module';

@Module({
  imports: [RepositoryModule, ConsoleLoggerModule, ZonesModule],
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
