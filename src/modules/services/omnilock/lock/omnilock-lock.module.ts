import { Module } from '@nestjs/common';
import { GetOmnilockLockListController } from './queries/get-omnilock-lock-list/get-omnilock-lock-list.controller';
import { GetOmnilockLockListUseCase } from './queries/get-omnilock-lock-list/get-omnilock-lock-list.use-case';
import { LogModule } from 'src/modules/core/log/log.module';
import { OmnilockManagerModule } from '../manager/get-omnilock-credentials/omnilock-manager.module';
import { GetOmnilockLockDetailUseCase } from './queries/get-omnilock-lock-detail/get-omnilock-lock-detail.use-case';
import { GetOmnilockLockDetailController } from './queries/get-omnilock-lock-detail/get-omnilock-lock-detail.controller';
import { PutOmnilockLockUnlockController } from './commands/put-omnilock-lock-unlock/put-omnilock-lock-unlock.controller';
import { PutOmnilockLockUnlockUseCase } from './commands/put-omnilock-lock-unlock/put-omnilock-lock-unlock.use-case';
import { GetOmnilockLockDateController } from './queries/get-omnilock-lock-date/get-omnilock-lock-date.controller';
import { GetOmnilockLockDateUseCase } from './queries/get-omnilock-lock-date/get-omnilock-lock-date.use-case';
import { PostOmnilockLockInitializeUseCase } from './commands/post-omnilock-lock-inicialize/post-omnilock-lock-initialize.use-case';
import { PostOmnilockLockInitializeController } from './commands/post-omnilock-lock-inicialize/post-omnilock-lock-initialize.controller';

@Module({
  imports: [LogModule, OmnilockManagerModule],
  controllers: [
    GetOmnilockLockListController,
    GetOmnilockLockDetailController,
    PutOmnilockLockUnlockController,
    GetOmnilockLockDateController,
    PostOmnilockLockInitializeController,
  ],
  providers: [
    GetOmnilockLockListUseCase,
    GetOmnilockLockDetailUseCase,
    PutOmnilockLockUnlockUseCase,
    GetOmnilockLockDateUseCase,
    PostOmnilockLockInitializeUseCase,

  ],
  exports: [
    GetOmnilockLockListUseCase,
    GetOmnilockLockDetailUseCase,
    PutOmnilockLockUnlockUseCase,
    GetOmnilockLockDateUseCase,
    PostOmnilockLockInitializeUseCase,

  ],
})
export class OmnilockLockModule {}
