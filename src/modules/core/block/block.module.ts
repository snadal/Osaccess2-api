import { Module } from '@nestjs/common';
import { PostBlockController } from './commands/post-block/post-block.controller';
import { GetBlockController } from './queries/get-block/get-block.controller';
import { PostBlockUseCase } from './commands/post-block/post-block.use-case';
import { GetBlockUseCase } from './queries/get-block/get-block.use-case';
import { TenantModule } from '../tenant/tenant.module';
import { GetBlockListController } from './queries/get-block-list/get-block-list.controller';
import { GetBlockListUseCase } from './queries/get-block-list/get-block-list.use-case';
import { LogModule } from '../log/log.module';

@Module({
  imports: [TenantModule, LogModule],
  controllers: [
    PostBlockController,
    GetBlockController,
    GetBlockListController,
  ],
  providers: [PostBlockUseCase, GetBlockUseCase, GetBlockListUseCase],
  exports: [PostBlockUseCase, GetBlockUseCase, GetBlockListUseCase],
})
export class BlockModule {}
