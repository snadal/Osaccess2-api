import { forwardRef, Module } from '@nestjs/common';
import { PostSpaceController } from './commands/post-space/post-space.controller';
import { GetSpaceController } from './queries/get-space/get-space.controller';
import { PostSpaceUseCase } from './commands/post-space/post-space.use-case';
import { GetSpaceUseCase } from './queries/get-space/get-space.use-case';
import { GetSpaceListController } from './queries/get-space-list/get-space-list.controller';
import { GetSpaceListUseCase } from './queries/get-space-list/get-space-list.use-case';
import { SubSpaceModule } from '../sub-space/sub-space.module';
import { LogModule } from '../log/log.module';
import { RepositoryModule } from '../repository/repository.module';
import { FloorModule } from '../floor/floor.module';
import { DeleteSpaceController } from './commands/delete-space/delete-space.controller';
import { DeleteSpaceUseCase } from './commands/delete-space/delete-space.use-case';
import { PutSpaceController } from './commands/put-space/put-space.controller';
import { PutSpaceUseCase } from './commands/put-space/put-space.use-case';

@Module({
  imports: [
    RepositoryModule,
    FloorModule,
    forwardRef(() => SubSpaceModule),
    LogModule,
  ],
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
