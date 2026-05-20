import { Module } from '@nestjs/common';
import { LocksModule } from 'src/modules/core/facilities/devices/locks/locks.module';
import { OmnilockLocksModule } from 'src/modules/integrations/omnilock/modules/locks/omnilock-locks.module';
import { OmnilockSharedModule } from 'src/modules/integrations/omnilock/shared/omnilock-shared.module';

import { UpkeyGetLockInitializeParamsController } from './use-cases/upkey-get-lock-initialize-params/upkey-get-lock-initialize-params.controller';
import { UpkeyGetLockInitializeParamsUseCase } from './use-cases/upkey-get-lock-initialize-params/upkey-get-lock-initialize-params.use-case';
import { UpkeyListOmnilockLocksController } from './use-cases/upkey-list-omnilock-locks/upkey-list-omnilock-locks.controller';
import { UpkeyListOmnilockLocksUseCase } from './use-cases/upkey-list-omnilock-locks/upkey-list-omnilock-locks.use-case';

@Module({
  imports: [LocksModule, OmnilockSharedModule, OmnilockLocksModule],
  controllers: [
    UpkeyListOmnilockLocksController,
    UpkeyGetLockInitializeParamsController,
  ],
  providers: [
    UpkeyListOmnilockLocksUseCase,
    UpkeyGetLockInitializeParamsUseCase,
  ],
  exports: [UpkeyListOmnilockLocksUseCase, UpkeyGetLockInitializeParamsUseCase],
})
export class UpkeyOmnilockLocksModule {}
