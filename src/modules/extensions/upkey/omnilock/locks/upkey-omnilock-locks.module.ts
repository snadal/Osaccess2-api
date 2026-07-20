import { Module } from '@nestjs/common';
import { LocksModule } from 'src/modules/core/facilities/devices/locks/locks.module';
import { OmnilockLocksModule } from 'src/modules/integrations/omnilock/modules/locks/omnilock-locks.module';
import { OmnilockSharedModule } from 'src/modules/integrations/omnilock/shared/omnilock-shared.module';

import { UpkeyGetLockInitializeParamsController } from './use-cases/upkey-get-lock-initialize-params/upkey-get-lock-initialize-params.controller';
import { UpkeyGetLockInitializeParamsUseCase } from './use-cases/upkey-get-lock-initialize-params/upkey-get-lock-initialize-params.use-case';
import { UpkeyListOmnilockLockHistoryController } from './use-cases/upkey-list-omnilock-lock-history/upkey-list-omnilock-lock-history.controller';
import { UpkeyListOmnilockLockHistoryUseCase } from './use-cases/upkey-list-omnilock-lock-history/upkey-list-omnilock-lock-history.use-case';
import { UpkeyListOmnilockLocksController } from './use-cases/upkey-list-omnilock-locks/upkey-list-omnilock-locks.controller';
import { UpkeyListOmnilockLocksUseCase } from './use-cases/upkey-list-omnilock-locks/upkey-list-omnilock-locks.use-case';
import { UpkeySynchronizeOmnilockLockController } from './use-cases/upkey-synchronize-omnilock-lock/upkey-synchronize-omnilock-lock.controller';
import { UpkeySynchronizeOmnilockLockUseCase } from './use-cases/upkey-synchronize-omnilock-lock/upkey-synchronize-omnilock-lock.use-case';

@Module({
  imports: [LocksModule, OmnilockSharedModule, OmnilockLocksModule],
  controllers: [
    UpkeyListOmnilockLocksController,
    UpkeyGetLockInitializeParamsController,
    UpkeyListOmnilockLockHistoryController,
    UpkeySynchronizeOmnilockLockController,
  ],
  providers: [
    UpkeyListOmnilockLocksUseCase,
    UpkeyGetLockInitializeParamsUseCase,
    UpkeyListOmnilockLockHistoryUseCase,
    UpkeySynchronizeOmnilockLockUseCase,
  ],
  exports: [
    UpkeyListOmnilockLocksUseCase,
    UpkeyGetLockInitializeParamsUseCase,
    UpkeyListOmnilockLockHistoryUseCase,
    UpkeySynchronizeOmnilockLockUseCase,
  ],
})
export class UpkeyOmnilockLocksModule {}
