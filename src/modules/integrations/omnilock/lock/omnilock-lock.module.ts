import { Module } from '@nestjs/common';
import { LogModule } from 'src/modules/core/log/log.module';
import { PostOmnilockLockInitializeController } from 'src/modules/integrations/omnilock/lock/commands/post-omnilock-lock-inicialize/post-omnilock-lock-initialize.controller';
import { PostOmnilockLockInitializeUseCase } from 'src/modules/integrations/omnilock/lock/commands/post-omnilock-lock-inicialize/post-omnilock-lock-initialize.use-case';
import { PutOmnilockLockUnlockController } from 'src/modules/integrations/omnilock/lock/commands/put-omnilock-lock-unlock/put-omnilock-lock-unlock.controller';
import { PutOmnilockLockUnlockUseCase } from 'src/modules/integrations/omnilock/lock/commands/put-omnilock-lock-unlock/put-omnilock-lock-unlock.use-case';
import { GetOmnilockLockDateController } from 'src/modules/integrations/omnilock/lock/queries/get-omnilock-lock-date/get-omnilock-lock-date.controller';
import { GetOmnilockLockDateUseCase } from 'src/modules/integrations/omnilock/lock/queries/get-omnilock-lock-date/get-omnilock-lock-date.use-case';
import { GetOmnilockLockDetailController } from 'src/modules/integrations/omnilock/lock/queries/get-omnilock-lock-detail/get-omnilock-lock-detail.controller';
import { GetOmnilockLockDetailUseCase } from 'src/modules/integrations/omnilock/lock/queries/get-omnilock-lock-detail/get-omnilock-lock-detail.use-case';
import { GetOmnilockLockListController } from 'src/modules/integrations/omnilock/lock/queries/get-omnilock-lock-list/get-omnilock-lock-list.controller';
import { GetOmnilockLockListUseCase } from 'src/modules/integrations/omnilock/lock/queries/get-omnilock-lock-list/get-omnilock-lock-list.use-case';
import { OmnilockManagerModule } from 'src/modules/integrations/omnilock/manager/get-omnilock-credentials/omnilock-manager.module';

import { PutOmnilockLockRenameController } from './commands/put-omnilock-lock-rename/put-omnilock-lock-rename.controller';
import { PutOmnilockLockRenameUseCase } from './commands/put-omnilock-lock-rename/put-omnilock-lock-rename.use-case';
import { PutOmnilockLockTransferController } from './commands/put-omnilock-lock-transfer/put-omnilock-lock-transfer.controller';
import { PutOmnilockLockTransferUseCase } from './commands/put-omnilock-lock-transfer/put-omnilock-lock-transfer.use-case';

@Module({
  imports: [LogModule, OmnilockManagerModule],
  controllers: [
    GetOmnilockLockListController,
    GetOmnilockLockDetailController,
    PutOmnilockLockUnlockController,
    PutOmnilockLockRenameController,
    GetOmnilockLockDateController,
    PostOmnilockLockInitializeController,
    PutOmnilockLockTransferController,
  ],
  providers: [
    GetOmnilockLockListUseCase,
    GetOmnilockLockDetailUseCase,
    PutOmnilockLockUnlockUseCase,
    PutOmnilockLockRenameUseCase,
    PutOmnilockLockTransferUseCase,
    GetOmnilockLockDateUseCase,
    PostOmnilockLockInitializeUseCase,
  ],
  exports: [
    GetOmnilockLockListUseCase,
    GetOmnilockLockDetailUseCase,
    PutOmnilockLockUnlockUseCase,
    PutOmnilockLockRenameUseCase,
    GetOmnilockLockDateUseCase,
    PostOmnilockLockInitializeUseCase,
    PutOmnilockLockTransferUseCase,
  ],
})
export class OmnilockLockModule {}
