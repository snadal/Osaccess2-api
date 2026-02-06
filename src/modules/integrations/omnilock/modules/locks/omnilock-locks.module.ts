import { Module } from '@nestjs/common';

import { OmnilockHttpClientUseCase } from '../../shared/omnilock-http-client/omnilock-http-client.use-case';
import { OmnilockSharedModule } from '../../shared/omnilock-shared.module';
import { OmnilockGetLockDateController } from './use-cases/omnilock-get-lock-date/omnilock-get-lock-date.controller';
import { OmnilockGetLockDateUseCase } from './use-cases/omnilock-get-lock-date/omnilock-get-lock-date.use-case';
import { OmnilockGetLockDetailController } from './use-cases/omnilock-get-lock-detail/omnilock-get-lock-detail.controller';
import { OmnilockGetLockDetailUseCase } from './use-cases/omnilock-get-lock-detail/omnilock-get-lock-detail.use-case';
import { OmnilockInitializeLockController } from './use-cases/omnilock-initialize-lock/omnilock-initialize-lock.controller';
import { OmnilockInitializeLockUseCase } from './use-cases/omnilock-initialize-lock/omnilock-initialize-lock.use-case';
import { OmnilockListLocksController } from './use-cases/omnilock-list-locks/omnilock-list-locks.controller';
import { OmnilockListLocksUseCase } from './use-cases/omnilock-list-locks/omnilock-list-locks.use-case';
import { OmnilockRenameLockController } from './use-cases/omnilock-rename-lock/omnilock-rename-lock.controller';
import { OmnilockRenameLockUseCase } from './use-cases/omnilock-rename-lock/omnilock-rename-lock.use-case';
import { OmnilockTransferLockController } from './use-cases/omnilock-transfer-lock/omnilock-transfer-lock.controller';
import { OmnilockTransferLockUseCase } from './use-cases/omnilock-transfer-lock/omnilock-transfer-lock.use-case';
import { OmnilockUnlockLockController } from './use-cases/omnilock-unlock-lock/omnilock-unlock-lock.controller';
import { OmnilockUnlockLockUseCase } from './use-cases/omnilock-unlock-lock/omnilock-unlock-lock.use-case';

@Module({
  imports: [OmnilockSharedModule],
  controllers: [
    OmnilockListLocksController,
    OmnilockGetLockDetailController,
    OmnilockGetLockDateController,
    OmnilockInitializeLockController,
    OmnilockUnlockLockController,
    OmnilockRenameLockController,
    OmnilockTransferLockController,
  ],
  providers: [
    OmnilockListLocksUseCase,
    OmnilockGetLockDetailUseCase,
    OmnilockGetLockDateUseCase,
    OmnilockInitializeLockUseCase,
    OmnilockUnlockLockUseCase,
    OmnilockRenameLockUseCase,
    OmnilockTransferLockUseCase,
    OmnilockHttpClientUseCase,
  ],
  exports: [
    OmnilockListLocksUseCase,
    OmnilockGetLockDetailUseCase,
    OmnilockGetLockDateUseCase,
    OmnilockInitializeLockUseCase,
    OmnilockUnlockLockUseCase,
    OmnilockRenameLockUseCase,
    OmnilockTransferLockUseCase,
    OmnilockHttpClientUseCase,
  ],
})
export class OmnilockLocksModule {}
