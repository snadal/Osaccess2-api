import { Module } from '@nestjs/common';
import { SpacesModule } from 'src/modules/core/spaces/spaces.module';
import { DeleteSubSpaceController } from 'src/modules/core/sub-space/commands/delete-sub-space/delete-sub-space.controller';
import { DeleteSubSpaceUseCase } from 'src/modules/core/sub-space/commands/delete-sub-space/delete-sub-space.use-case';
import { PostSubSpaceController } from 'src/modules/core/sub-space/commands/post-sub-space/post-sub-space.controller';
import { PostSubSpaceUseCase } from 'src/modules/core/sub-space/commands/post-sub-space/post-sub-space.use-case';
import { PutSubSpaceController } from 'src/modules/core/sub-space/commands/put-sub-space/put-sub-space.controller';
import { PutSubSpaceUseCase } from 'src/modules/core/sub-space/commands/put-sub-space/put-sub-space.use-case';
import { GetSubSpaceController } from 'src/modules/core/sub-space/queries/get-sub-space/get-sub-space.controller';
import { GetSubSpaceUseCase } from 'src/modules/core/sub-space/queries/get-sub-space/get-sub-space.use-case';
import { GetSubSpaceListController } from 'src/modules/core/sub-space/queries/get-sub-space-list/get-sub-space-list.controller';
import { GetSubSpaceListUseCase } from 'src/modules/core/sub-space/queries/get-sub-space-list/get-sub-space-list.use-case';
import { RepositoryModule } from 'src/modules/repository/repository.module';
import { ConsoleLoggerModule } from 'src/shared/logging/console-logger/console-logger.module';

@Module({
  imports: [RepositoryModule, SpacesModule, ConsoleLoggerModule],
  controllers: [
    PostSubSpaceController,
    GetSubSpaceController,
    GetSubSpaceListController,
    DeleteSubSpaceController,
    PutSubSpaceController,
  ],
  providers: [
    PostSubSpaceUseCase,
    GetSubSpaceUseCase,
    GetSubSpaceListUseCase,
    DeleteSubSpaceUseCase,
    DeleteSubSpaceUseCase,
    PutSubSpaceUseCase,
  ],
  exports: [
    PostSubSpaceUseCase,
    GetSubSpaceUseCase,
    GetSubSpaceListUseCase,
    DeleteSubSpaceUseCase,
    PutSubSpaceUseCase,
  ],
})
export class SubSpaceModule {}
