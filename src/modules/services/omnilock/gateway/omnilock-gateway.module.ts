import { Module } from '@nestjs/common';
import { LogModule } from 'src/modules/core/log/log.module';
import { OmnilockManagerModule } from '../manager/get-omnilock-credentials/omnilock-manager.module';
import { GetOmnilockGatewayListController } from './queries/get-omnilock-gateway-list/get-omnilock-gateway-list.controller';
import { GetOmnilockGatewayListUseCase } from './queries/get-omnilock-gateway-list/get-omnilock-gateway-list.use-case';
import { GetOmnilockGatewayListByLockController } from './queries/get-omnilock-gateway-list-by-lock/get-omnilock-gateway-list-by-lock.controller';
import { GetOmnilockGatewayListByLockUseCase } from './queries/get-omnilock-gateway-list-by-lock/get-omnilock-gateway-list-by-lock.use-case';
import { GetOmnilockGatewayLockUseCase } from './queries/get-omnilock-gateway-locks/get-omnilock-gateway-list.use-case';
import { GetOmnilockGatewayLockController } from './queries/get-omnilock-gateway-locks/get-omnilock-gateway-list.controller';
import { GetOmnilockGatewayInitializedController } from './queries/get-omnilock-gateway-initialized/get-omnilock-gateway-initializer.controller';
import { GetOmnilockGatewayInitializedUseCase } from './queries/get-omnilock-gateway-initialized/get-omnilock-gateway-initialized.use-case';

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
