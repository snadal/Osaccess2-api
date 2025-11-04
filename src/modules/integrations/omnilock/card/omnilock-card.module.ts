import { Module } from '@nestjs/common';
import { LogModule } from 'src/modules/core/log/log.module';
import { DeleteOmnilockCardDeleteController } from 'src/modules/integrations/omnilock/card/commands/delete-omnilock-card-delete/delete-omnilock-card-delete.controller';
import { DeleteOmnilockCardDeleteUseCase } from 'src/modules/integrations/omnilock/card/commands/delete-omnilock-card-delete/delete-omnilock-card-delete.use-case';
import { DeleteOmnilockCardDeleteByUidController } from 'src/modules/integrations/omnilock/card/commands/delete-omnilock-card-delete-by-id/delete-omnilock-card-delete-by-id.controller';
import { DeleteOmnilockCardDeleteByUidUseCase } from 'src/modules/integrations/omnilock/card/commands/delete-omnilock-card-delete-by-id/delete-omnilock-card-delete-by-id.use-case';
import { PostOmnilockCardController } from 'src/modules/integrations/omnilock/card/commands/post-omnilock-card-add/post-omnilock-card-add.controller';
import { PostOmnilockCardUseCase } from 'src/modules/integrations/omnilock/card/commands/post-omnilock-card-add/post-omnilock-card-add.use-case';
import { GetOmnilockCardListController } from 'src/modules/integrations/omnilock/card/queries/get-omnilock-card-list/get-omnilock-card-list.controller';
import { GetOmnilockCardListUseCase } from 'src/modules/integrations/omnilock/card/queries/get-omnilock-card-list/get-omnilock-card-list.use-case';
import { OmnilockManagerModule } from 'src/modules/integrations/omnilock/manager/get-omnilock-credentials/omnilock-manager.module';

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
