import { Module } from '@nestjs/common';
import { GatewayOmnilockEnrichmentService } from 'src/modules/core/facilities/devices/gateways/services/gateway-omnilock-enrichment.service';
import { GatewayOmnilockSyncService } from 'src/modules/core/facilities/devices/gateways/services/gateway-omnilock-sync.service';
import { CreateGatewayController } from 'src/modules/core/facilities/devices/gateways/use-cases/create-gateway/create-gateway.controller';
import { CreateGatewayUseCase } from 'src/modules/core/facilities/devices/gateways/use-cases/create-gateway/create-gateway.use-case';
import { DeleteGatewayController } from 'src/modules/core/facilities/devices/gateways/use-cases/delete-gateway/delete-gateway.controller';
import { DeleteGatewayUseCase } from 'src/modules/core/facilities/devices/gateways/use-cases/delete-gateway/delete-gateway.use-case';
import { GetGatewayController } from 'src/modules/core/facilities/devices/gateways/use-cases/get-gateway/get-gateway.controller';
import { GetGatewayUseCase } from 'src/modules/core/facilities/devices/gateways/use-cases/get-gateway/get-gateway.use-case';
import { ListGatewaysController } from 'src/modules/core/facilities/devices/gateways/use-cases/list-gateways/list-gateways.controller';
import { ListGatewaysUseCase } from 'src/modules/core/facilities/devices/gateways/use-cases/list-gateways/list-gateways.use-case';
import { PullGatewaysController } from 'src/modules/core/facilities/devices/gateways/use-cases/pull-gateways/pull-gateways.controller';
import { PullGatewaysUseCase } from 'src/modules/core/facilities/devices/gateways/use-cases/pull-gateways/pull-gateways.use-case';
import { SyncGatewayOmnilockController } from 'src/modules/core/facilities/devices/gateways/use-cases/sync-gateway-omnilock/sync-gateway-omnilock.controller';
import { SyncGatewayOmnilockUseCase } from 'src/modules/core/facilities/devices/gateways/use-cases/sync-gateway-omnilock/sync-gateway-omnilock.use-case';
import { SyncGatewaysOmnilockController } from 'src/modules/core/facilities/devices/gateways/use-cases/sync-gateways-omnilock/sync-gateways-omnilock.controller';
import { SyncGatewaysOmnilockUseCase } from 'src/modules/core/facilities/devices/gateways/use-cases/sync-gateways-omnilock/sync-gateways-omnilock.use-case';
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
    SyncGatewayOmnilockController,
    SyncGatewaysOmnilockController,
  ],
  providers: [
    GatewayOmnilockEnrichmentService,
    GatewayOmnilockSyncService,
    CreateGatewayUseCase,
    GetGatewayUseCase,
    ListGatewaysUseCase,
    UpdateGatewayUseCase,
    DeleteGatewayUseCase,
    PullGatewaysUseCase,
    SyncGatewayOmnilockUseCase,
    SyncGatewaysOmnilockUseCase,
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
