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
  ],
  providers: [PostSpaceUseCase, GetSpaceUseCase, GetSpaceListUseCase],
  exports: [PostSpaceUseCase, GetSpaceUseCase, GetSpaceListUseCase],
})
export class SpaceModule {}
