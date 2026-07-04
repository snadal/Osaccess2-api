import { Module } from '@nestjs/common';

import { OmnilockSharedModule } from '../../shared/omnilock-shared.module';
// import { OmnilockGetGatewayIsInitializedController } from './use-cases/omnilock-get-gateway-is-initialized/omnilock-get-gateway-is-initialized.controller';
import { OmnilockGetGatewayIsInitializedUseCase } from './use-cases/omnilock-get-gateway-is-initialized/omnilock-get-gateway-is-initialized.use-case';
import { OmnilockListGatewayLocksController } from './use-cases/omnilock-list-gateway-locks/omnilock-list-gateway-locks.controller';
import { OmnilockListGatewayLocksUseCase } from './use-cases/omnilock-list-gateway-locks/omnilock-list-gateway-locks.use-case';
import { OmnilockListGatewaysController } from './use-cases/omnilock-list-gateways/omnilock-list-gateways.controller';
import { OmnilockListGatewaysUseCase } from './use-cases/omnilock-list-gateways/omnilock-list-gateways.use-case';
import { OmnilockListGatewaysByLockController } from './use-cases/omnilock-list-gateways-by-lock/omnilock-list-gateways-by-lock.controller';
import { OmnilockListGatewaysByLockUseCase } from './use-cases/omnilock-list-gateways-by-lock/omnilock-list-gateways-by-lock.use-case';
// import { OmnilockUploadGatewayDetailController } from './use-cases/omnilock-upload-gateway-detail/omnilock-upload-gateway-detail.controller';
import { OmnilockUploadGatewayDetailUseCase } from './use-cases/omnilock-upload-gateway-detail/omnilock-upload-gateway-detail.use-case';

@Module({
  imports: [OmnilockSharedModule],
  controllers: [
    OmnilockListGatewaysController,
    OmnilockListGatewaysByLockController,
    OmnilockListGatewayLocksController,
  ],
  providers: [
    OmnilockListGatewaysUseCase,
    OmnilockListGatewaysByLockUseCase,
    OmnilockListGatewayLocksUseCase,
    OmnilockGetGatewayIsInitializedUseCase,
    OmnilockUploadGatewayDetailUseCase,
  ],
  exports: [
    OmnilockListGatewaysUseCase,
    OmnilockListGatewaysByLockUseCase,
    OmnilockListGatewayLocksUseCase,
    OmnilockGetGatewayIsInitializedUseCase,
    OmnilockUploadGatewayDetailUseCase,
  ],
})
export class OmnilockGatewaysModule {}
