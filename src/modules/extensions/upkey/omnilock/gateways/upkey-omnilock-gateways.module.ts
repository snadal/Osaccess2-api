import { Module } from '@nestjs/common';
import { OmnilockGatewaysModule } from 'src/modules/integrations/omnilock/modules/gateways/omnilock-gateways.module';
import { OmnilockSharedModule } from 'src/modules/integrations/omnilock/shared/omnilock-shared.module';

import { UpkeyGetOmnilockGatewayIsInitializedController } from './use-cases/upkey-get-omnilock-gateway-is-initialized/upkey-get-omnilock-gateway-is-initialized.controller';
import { UpkeyGetOmnilockGatewayIsInitializedUseCase } from './use-cases/upkey-get-omnilock-gateway-is-initialized/upkey-get-omnilock-gateway-is-initialized.use-case';
import { UpkeyListOmnilockGatewayLocksController } from './use-cases/upkey-list-omnilock-gateway-locks/upkey-list-omnilock-gateway-locks.controller';
import { UpkeyListOmnilockGatewayLocksUseCase } from './use-cases/upkey-list-omnilock-gateway-locks/upkey-list-omnilock-gateway-locks.use-case';
import { UpkeyListOmnilockGatewaysController } from './use-cases/upkey-list-omnilock-gateways/upkey-list-omnilock-gateways.controller';
import { UpkeyListOmnilockGatewaysUseCase } from './use-cases/upkey-list-omnilock-gateways/upkey-list-omnilock-gateways.use-case';
import { UpkeyListOmnilockGatewaysByLockController } from './use-cases/upkey-list-omnilock-gateways-by-lock/upkey-list-omnilock-gateways-by-lock.controller';
import { UpkeyListOmnilockGatewaysByLockUseCase } from './use-cases/upkey-list-omnilock-gateways-by-lock/upkey-list-omnilock-gateways-by-lock.use-case';
import { UpkeyUploadOmnilockGatewayDetailController } from './use-cases/upkey-upload-omnilock-gateway-detail/upkey-upload-omnilock-gateway-detail.controller';
import { UpkeyUploadOmnilockGatewayDetailUseCase } from './use-cases/upkey-upload-omnilock-gateway-detail/upkey-upload-omnilock-gateway-detail.use-case';

@Module({
  imports: [OmnilockSharedModule, OmnilockGatewaysModule],
  controllers: [
    UpkeyListOmnilockGatewaysController,
    UpkeyListOmnilockGatewaysByLockController,
    UpkeyListOmnilockGatewayLocksController,
    UpkeyGetOmnilockGatewayIsInitializedController,
    UpkeyUploadOmnilockGatewayDetailController,
  ],
  providers: [
    UpkeyListOmnilockGatewaysUseCase,
    UpkeyListOmnilockGatewaysByLockUseCase,
    UpkeyListOmnilockGatewayLocksUseCase,
    UpkeyGetOmnilockGatewayIsInitializedUseCase,
    UpkeyUploadOmnilockGatewayDetailUseCase,
  ],
  exports: [
    UpkeyListOmnilockGatewaysUseCase,
    UpkeyListOmnilockGatewaysByLockUseCase,
    UpkeyListOmnilockGatewayLocksUseCase,
    UpkeyGetOmnilockGatewayIsInitializedUseCase,
    UpkeyUploadOmnilockGatewayDetailUseCase,
  ],
})
export class UpkeyOmnilockGatewaysModule {}
