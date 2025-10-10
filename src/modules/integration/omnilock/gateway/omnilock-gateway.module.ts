import { Module } from '@nestjs/common';
import { LogModule } from 'src/modules/core/log/log.module';
import { GetOmnilockGatewayInitializedController } from 'src/modules/integration/omnilock/gateway/queries/get-omnilock-gateway-initialized/get-omnilock-gateway-initialized.controller';
import { GetOmnilockGatewayInitializedUseCase } from 'src/modules/integration/omnilock/gateway/queries/get-omnilock-gateway-initialized/get-omnilock-gateway-initialized.use-case';
import { GetOmnilockGatewayListController } from 'src/modules/integration/omnilock/gateway/queries/get-omnilock-gateway-list/get-omnilock-gateway-list.controller';
import { GetOmnilockGatewayListUseCase } from 'src/modules/integration/omnilock/gateway/queries/get-omnilock-gateway-list/get-omnilock-gateway-list.use-case';
import { GetOmnilockGatewayListByLockController } from 'src/modules/integration/omnilock/gateway/queries/get-omnilock-gateway-list-by-lock/get-omnilock-gateway-list-by-lock.controller';
import { GetOmnilockGatewayListByLockUseCase } from 'src/modules/integration/omnilock/gateway/queries/get-omnilock-gateway-list-by-lock/get-omnilock-gateway-list-by-lock.use-case';
import { GetOmnilockGatewayLockController } from 'src/modules/integration/omnilock/gateway/queries/get-omnilock-gateway-locks/get-omnilock-gateway-list.controller';
import { GetOmnilockGatewayLockUseCase } from 'src/modules/integration/omnilock/gateway/queries/get-omnilock-gateway-locks/get-omnilock-gateway-list.use-case';
import { OmnilockManagerModule } from 'src/modules/integration/omnilock/manager/get-omnilock-credentials/omnilock-manager.module';

@Module({
  imports: [LogModule, OmnilockManagerModule],
  controllers: [
    GetOmnilockGatewayListController,
    GetOmnilockGatewayListByLockController,
    GetOmnilockGatewayLockController,
    GetOmnilockGatewayInitializedController,
  ],
  providers: [
    GetOmnilockGatewayListUseCase,
    GetOmnilockGatewayListByLockUseCase,
    GetOmnilockGatewayLockUseCase,
    GetOmnilockGatewayInitializedUseCase,
  ],
  exports: [
    GetOmnilockGatewayListUseCase,
    GetOmnilockGatewayListByLockUseCase,
    GetOmnilockGatewayLockUseCase,
    GetOmnilockGatewayInitializedUseCase,
  ],
})
export class OmnilockGatewayModule {}
