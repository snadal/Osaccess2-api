import { Module } from '@nestjs/common';
import { LogModule } from 'src/modules/core/log/log.module';
import { GetOmnilockGatewayInitializedController } from 'src/modules/integrations/omnilock/gateway/queries/get-omnilock-gateway-initialized/get-omnilock-gateway-initialized.controller';
import { GetOmnilockGatewayInitializedUseCase } from 'src/modules/integrations/omnilock/gateway/queries/get-omnilock-gateway-initialized/get-omnilock-gateway-initialized.use-case';
import { GetOmnilockGatewayListController } from 'src/modules/integrations/omnilock/gateway/queries/get-omnilock-gateway-list/get-omnilock-gateway-list.controller';
import { GetOmnilockGatewayListUseCase } from 'src/modules/integrations/omnilock/gateway/queries/get-omnilock-gateway-list/get-omnilock-gateway-list.use-case';
import { GetOmnilockGatewayListByLockController } from 'src/modules/integrations/omnilock/gateway/queries/get-omnilock-gateway-list-by-lock/get-omnilock-gateway-list-by-lock.controller';
import { GetOmnilockGatewayListByLockUseCase } from 'src/modules/integrations/omnilock/gateway/queries/get-omnilock-gateway-list-by-lock/get-omnilock-gateway-list-by-lock.use-case';
import { GetOmnilockGatewayLockController } from 'src/modules/integrations/omnilock/gateway/queries/get-omnilock-gateway-locks/get-omnilock-gateway-list.controller';
import { GetOmnilockGatewayLockUseCase } from 'src/modules/integrations/omnilock/gateway/queries/get-omnilock-gateway-locks/get-omnilock-gateway-list.use-case';
import { OmnilockManagerModule } from 'src/modules/integrations/omnilock/manager/get-omnilock-credentials/omnilock-manager.module';

import { PutOmnilockGatewayRenameController } from './commands/put-omnilock-gateway-rename/put-omnilock-gateway-rename.controller';
import { PutOmnilockGatewayRenameUseCase } from './commands/put-omnilock-gateway-rename/put-omnilock-gateway-rename.use-case';
import { PutOmnilockGatewayTransferController } from './commands/put-omnilock-gateway-transfer/put-omnilock-gateway-transfer.controller';
import { PutOmnilockGatewayTransferUseCase } from './commands/put-omnilock-gateway-transfer/put-omnilock-gateway-transfer.use-case';

@Module({
  imports: [LogModule, OmnilockManagerModule],
  controllers: [
    GetOmnilockGatewayListController,
    GetOmnilockGatewayListByLockController,
    GetOmnilockGatewayLockController,
    GetOmnilockGatewayInitializedController,
    PutOmnilockGatewayRenameController,
    PutOmnilockGatewayTransferController,
  ],
  providers: [
    GetOmnilockGatewayListUseCase,
    GetOmnilockGatewayListByLockUseCase,
    GetOmnilockGatewayLockUseCase,
    GetOmnilockGatewayInitializedUseCase,
    PutOmnilockGatewayRenameUseCase,
    PutOmnilockGatewayTransferUseCase,
  ],
  exports: [
    GetOmnilockGatewayListUseCase,
    GetOmnilockGatewayListByLockUseCase,
    GetOmnilockGatewayLockUseCase,
    GetOmnilockGatewayInitializedUseCase,
    PutOmnilockGatewayRenameUseCase,
    PutOmnilockGatewayTransferUseCase,
  ],
})
export class OmnilockGatewayModule {}
