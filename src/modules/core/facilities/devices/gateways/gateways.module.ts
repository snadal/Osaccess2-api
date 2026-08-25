import { Module } from '@nestjs/common';
import { GatewayOmnilockEnrichmentService } from 'src/modules/core/facilities/devices/gateways/services/gateway-omnilock-enrichment.service';
import { GatewayOmnilockPullStatusService } from 'src/modules/core/facilities/devices/gateways/services/gateway-omnilock-pull-status.service';
import { CreateGatewayController } from 'src/modules/core/facilities/devices/gateways/use-cases/create-gateway/create-gateway.controller';
import { CreateGatewayUseCase } from 'src/modules/core/facilities/devices/gateways/use-cases/create-gateway/create-gateway.use-case';
import { DeleteGatewayController } from 'src/modules/core/facilities/devices/gateways/use-cases/delete-gateway/delete-gateway.controller';
import { DeleteGatewayUseCase } from 'src/modules/core/facilities/devices/gateways/use-cases/delete-gateway/delete-gateway.use-case';
import { GetGatewayController } from 'src/modules/core/facilities/devices/gateways/use-cases/get-gateway/get-gateway.controller';
import { GetGatewayUseCase } from 'src/modules/core/facilities/devices/gateways/use-cases/get-gateway/get-gateway.use-case';
import { ListGatewaysController } from 'src/modules/core/facilities/devices/gateways/use-cases/list-gateways/list-gateways.controller';
import { ListGatewaysUseCase } from 'src/modules/core/facilities/devices/gateways/use-cases/list-gateways/list-gateways.use-case';
import { PullGatewayStatusFromOmnilockController } from 'src/modules/core/facilities/devices/gateways/use-cases/pull-gateway-status-from-omnilock/pull-gateway-status-from-omnilock.controller';
import { PullGatewayStatusFromOmnilockUseCase } from 'src/modules/core/facilities/devices/gateways/use-cases/pull-gateway-status-from-omnilock/pull-gateway-status-from-omnilock.use-case';
import { PullGatewaysController } from 'src/modules/core/facilities/devices/gateways/use-cases/pull-gateways/pull-gateways.controller';
import { PullGatewaysUseCase } from 'src/modules/core/facilities/devices/gateways/use-cases/pull-gateways/pull-gateways.use-case';
import { PullGatewaysStatusFromOmnilockController } from 'src/modules/core/facilities/devices/gateways/use-cases/pull-gateways-status-from-omnilock/pull-gateways-status-from-omnilock.controller';
import { PullGatewaysStatusFromOmnilockUseCase } from 'src/modules/core/facilities/devices/gateways/use-cases/pull-gateways-status-from-omnilock/pull-gateways-status-from-omnilock.use-case';
import { UpdateGatewayController } from 'src/modules/core/facilities/devices/gateways/use-cases/update-gateway/update-gateway.controller';
import { UpdateGatewayUseCase } from 'src/modules/core/facilities/devices/gateways/use-cases/update-gateway/update-gateway.use-case';
import { OmnilockModule } from 'src/modules/integrations/omnilock/omnilock.module';
import { RepositoryModule } from 'src/modules/repository/repository.module';
import { ConsoleLoggerModule } from 'src/shared/logging/console-logger/console-logger.module';

@Module({
  imports: [RepositoryModule, ConsoleLoggerModule, OmnilockModule],
  controllers: [
    CreateGatewayController,
    GetGatewayController,
    ListGatewaysController,
    UpdateGatewayController,
    DeleteGatewayController,
    PullGatewaysController,
    PullGatewayStatusFromOmnilockController,
    PullGatewaysStatusFromOmnilockController,
  ],
  providers: [
    GatewayOmnilockEnrichmentService,
    GatewayOmnilockPullStatusService,
    CreateGatewayUseCase,
    GetGatewayUseCase,
    ListGatewaysUseCase,
    UpdateGatewayUseCase,
    DeleteGatewayUseCase,
    PullGatewaysUseCase,
    PullGatewayStatusFromOmnilockUseCase,
    PullGatewaysStatusFromOmnilockUseCase,
  ],
  exports: [
    CreateGatewayUseCase,
    GetGatewayUseCase,
    ListGatewaysUseCase,
    UpdateGatewayUseCase,
    DeleteGatewayUseCase,
    PullGatewaysUseCase,
  ],
})
export class GatewaysModule {}
