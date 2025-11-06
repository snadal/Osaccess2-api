import { Module } from '@nestjs/common';
import { FloorModule } from 'src/modules/core/floor/floor.module';
import { DeleteSpaceController } from 'src/modules/core/space/commands/delete-space/delete-space.controller';
import { DeleteSpaceUseCase } from 'src/modules/core/space/commands/delete-space/delete-space.use-case';
import { PostSpaceController } from 'src/modules/core/space/commands/post-space/post-space.controller';
import { PostSpaceUseCase } from 'src/modules/core/space/commands/post-space/post-space.use-case';
import { PutSpaceController } from 'src/modules/core/space/commands/put-space/put-space.controller';
import { PutSpaceUseCase } from 'src/modules/core/space/commands/put-space/put-space.use-case';
import { GetSpaceController } from 'src/modules/core/space/queries/get-space/get-space.controller';
import { GetSpaceUseCase } from 'src/modules/core/space/queries/get-space/get-space.use-case';
import { GetSpaceListController } from 'src/modules/core/space/queries/get-space-list/get-space-list.controller';
import { GetSpaceListUseCase } from 'src/modules/core/space/queries/get-space-list/get-space-list.use-case';
import { RepositoryModule } from 'src/modules/repository/repository.module';
import { ConsoleLoggerModule } from 'src/shared/logging/console-logger/console-logger.module';

@Module({
  imports: [RepositoryModule, FloorModule, ConsoleLoggerModule],
  controllers: [
    PostSpaceController,
    GetSpaceController,
    GetSpaceListController,
    DeleteSpaceController,
    PutSpaceController,
  ],
  providers: [
    PostSpaceUseCase,
    GetSpaceUseCase,
    GetSpaceListUseCase,
    DeleteSpaceUseCase,
    PutSpaceUseCase,
  ],
  exports: [
    PostSpaceUseCase,
    GetSpaceUseCase,
    GetSpaceListUseCase,
    DeleteSpaceUseCase,
    PutSpaceUseCase,
  ],
})
export class SpaceModule {}
