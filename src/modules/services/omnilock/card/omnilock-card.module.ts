import { Module } from '@nestjs/common';
import { LogModule } from 'src/modules/core/log/log.module';
import { OmnilockManagerModule } from '../manager/get-omnilock-credentials/omnilock-manager.module';
import { GetOmnilockCardListController } from './queries/get-omnilock-card-list/get-omnilock-card-list.controller';
import { GetOmnilockCardListUseCase } from './queries/get-omnilock-card-list/get-omnilock-card-list.use-case';
import { DeleteOmnilockCardDeleteController, } from './commands/delete-omnilock-card-delete/delete-omnilock-card-delete.controller';
import { DeleteOmnilockCardDeleteUseCase, } from './commands/delete-omnilock-card-delete/delete-omnilock-card-delete.use-case';
import { PostOmnilockCardController } from './commands/post-omnilock-card-add/post-omnilock-card-add.controller';
import { PostOmnilockCardUseCase } from './commands/post-omnilock-card-add/post-omnilock-card-add.use-case';
import { DeleteOmnilockCardDeleteByUidController } from './commands/delete-omnilock-card-delete-by-id/delete-omnilock-card-delete-by-id.controller';
import { DeleteOmnilockCardDeleteByUidUseCase } from './commands/delete-omnilock-card-delete-by-id/delete-omnilock-card-delete-by-id.use-case';

@Module({
  imports: [LogModule, OmnilockManagerModule],
  controllers: [
    GetOmnilockCardListController,
    DeleteOmnilockCardDeleteController,
    DeleteOmnilockCardDeleteByUidController,
    PostOmnilockCardController,
  ],
  providers: [
    GetOmnilockCardListUseCase,
    DeleteOmnilockCardDeleteUseCase,
    DeleteOmnilockCardDeleteByUidUseCase,
    PostOmnilockCardUseCase,
  ],
  exports: [
    GetOmnilockCardListUseCase,
    DeleteOmnilockCardDeleteUseCase,
    DeleteOmnilockCardDeleteByUidUseCase,
    PostOmnilockCardUseCase,
  ],
})
export class OmnilockCardModule {}
