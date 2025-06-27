import { forwardRef, Module } from '@nestjs/common';
import { PostSpaceController } from './commands/post-space/post-space.controller';
import { GetSpaceController } from './queries/get-space/get-space.controller';
import { PostSpaceUseCase } from './commands/post-space/post-space.use-case';
import { GetSpaceUseCase } from './queries/get-space/get-space.use-case';
import { TenantModule } from '../tenant/tenant.module';
import { BlockModule } from '../block/block.module';
import { GetSpaceListController } from './queries/get-space-list/get-space-list.controller';
import { GetSpaceListUseCase } from './queries/get-space-list/get-space-list.use-case';
import { SubSpaceModule } from '../sub-space/sub-space.module';
import { LogModule } from '../log/log.module';
import { DeleteSpaceController } from './commands/delete-space/delete-space.controller';
import { DeleteSpaceUseCase } from './commands/delete-space/delete-space.use-case';

@Module({
  imports: [
    TenantModule,
    BlockModule,
    forwardRef(() => SubSpaceModule),
    LogModule,
  ],
  controllers: [
    PostSpaceController,
    GetSpaceController,
    GetSpaceListController,
    DeleteSpaceController,
  ],
  providers: [
    PostSpaceUseCase,
    GetSpaceUseCase,
    GetSpaceListUseCase,
    DeleteSpaceUseCase,
  ],
  exports: [
    PostSpaceUseCase,
    GetSpaceUseCase,
    GetSpaceListUseCase,
    DeleteSpaceUseCase,
  ],
})
export class SpaceModule {}
