import { Module } from '@nestjs/common';

import { OmnilockSharedModule } from '../../shared/omnilock-shared.module';
import { OmnilockDeleteLockController } from './use-cases/omnilock-delete-lock/omnilock-delete-lock.controller';
import { OmnilockDeleteLockUseCase } from './use-cases/omnilock-delete-lock/omnilock-delete-lock.use-case';
// import { OmnilockGetLockDateController } from './use-cases/omnilock-get-lock-date/omnilock-get-lock-date.controller';
import { OmnilockGetLockDateUseCase } from './use-cases/omnilock-get-lock-date/omnilock-get-lock-date.use-case';
import { OmnilockGetLockDetailController } from './use-cases/omnilock-get-lock-detail/omnilock-get-lock-detail.controller';
import { OmnilockGetLockDetailUseCase } from './use-cases/omnilock-get-lock-detail/omnilock-get-lock-detail.use-case';
// import { OmnilockInitializeLockController } from './use-cases/omnilock-initialize-lock/omnilock-initialize-lock.controller';
import { OmnilockInitializeLockUseCase } from './use-cases/omnilock-initialize-lock/omnilock-initialize-lock.use-case';
import { OmnilockListLockHistoryController } from './use-cases/omnilock-list-lock-history/omnilock-list-lock-history.controller';
import { OmnilockListLockHistoryUseCase } from './use-cases/omnilock-list-lock-history/omnilock-list-lock-history.use-case';
import { OmnilockListLockPasswordsController } from './use-cases/omnilock-list-lock-passwords/omnilock-list-lock-passwords.controller';
import { OmnilockListLockPasswordsUseCase } from './use-cases/omnilock-list-lock-passwords/omnilock-list-lock-passwords.use-case';
import { OmnilockListLocksController } from './use-cases/omnilock-list-locks/omnilock-list-locks.controller';
import { OmnilockListLocksUseCase } from './use-cases/omnilock-list-locks/omnilock-list-locks.use-case';
import { OmnilockRenameLockController } from './use-cases/omnilock-rename-lock/omnilock-rename-lock.controller';
import { OmnilockRenameLockUseCase } from './use-cases/omnilock-rename-lock/omnilock-rename-lock.use-case';
import { OmnilockSynchronizeLockController } from './use-cases/omnilock-synchronize-lock/omnilock-synchronize-lock.controller';
import { OmnilockSynchronizeLockUseCase } from './use-cases/omnilock-synchronize-lock/omnilock-synchronize-lock.use-case';
// import { OmnilockUnlockLockController } from './use-cases/omnilock-unlock-lock/omnilock-unlock-lock.controller';
import { OmnilockUnlockLockUseCase } from './use-cases/omnilock-unlock-lock/omnilock-unlock-lock.use-case';

@Module({
  imports: [OmnilockSharedModule],
  controllers: [
    OmnilockListLocksController,
    OmnilockGetLockDetailController,
    OmnilockListLockPasswordsController,
    OmnilockListLockHistoryController,
    OmnilockSynchronizeLockController,
    OmnilockDeleteLockController,
    OmnilockRenameLockController,
  ],
  providers: [
    OmnilockListLocksUseCase,
    OmnilockListLockPasswordsUseCase,
    OmnilockListLockHistoryUseCase,
    OmnilockSynchronizeLockUseCase,
    OmnilockGetLockDetailUseCase,
    OmnilockGetLockDateUseCase,
    OmnilockInitializeLockUseCase,
    OmnilockUnlockLockUseCase,
    OmnilockDeleteLockUseCase,
    OmnilockRenameLockUseCase,
  ],
  exports: [
    OmnilockListLocksUseCase,
    OmnilockListLockPasswordsUseCase,
    OmnilockListLockHistoryUseCase,
    OmnilockSynchronizeLockUseCase,
    OmnilockGetLockDetailUseCase,
    OmnilockGetLockDateUseCase,
    OmnilockInitializeLockUseCase,
    OmnilockUnlockLockUseCase,
    OmnilockDeleteLockUseCase,
    OmnilockRenameLockUseCase,
  ],
})
export class OmnilockLocksModule {}
