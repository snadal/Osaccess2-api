import { Module } from '@nestjs/common';
import { GatewaySlotsModule } from 'src/modules/core/facilities/gateway-slots/gateway-slots.module';
import { CreateGatewayController } from 'src/modules/core/facilities/gateways/use-cases/create-gateway/create-gateway.controller';
import { CreateGatewayUseCase } from 'src/modules/core/facilities/gateways/use-cases/create-gateway/create-gateway.use-case';
import { DeleteGatewayController } from 'src/modules/core/facilities/gateways/use-cases/delete-gateway/delete-gateway.controller';
import { DeleteGatewayUseCase } from 'src/modules/core/facilities/gateways/use-cases/delete-gateway/delete-gateway.use-case';
import { GetGatewayController } from 'src/modules/core/facilities/gateways/use-cases/get-gateway/get-gateway.controller';
import { GetGatewayUseCase } from 'src/modules/core/facilities/gateways/use-cases/get-gateway/get-gateway.use-case';
import { ListGatewaysController } from 'src/modules/core/facilities/gateways/use-cases/list-gateways/list-gateways.controller';
import { ListGatewaysUseCase } from 'src/modules/core/facilities/gateways/use-cases/list-gateways/list-gateways.use-case';
import { UpdateGatewayController } from 'src/modules/core/facilities/gateways/use-cases/update-gateway/update-gateway.controller';
import { UpdateGatewayUseCase } from 'src/modules/core/facilities/gateways/use-cases/update-gateway/update-gateway.use-case';
import { OmnilockModule } from 'src/modules/integrations/omnilock/omnilock.module';
import { RepositoryModule } from 'src/modules/repository/repository.module';
import { ConsoleLoggerModule } from 'src/shared/logging/console-logger/console-logger.module';

@Module({
  imports: [
    RepositoryModule,
    ConsoleLoggerModule,
    GatewaySlotsModule,
    OmnilockModule,
  ],
  controllers: [
    CreateGatewayController,
    GetGatewayController,
    ListGatewaysController,
    UpdateGatewayController,
    DeleteGatewayController,
  ],
  providers: [
    CreateGatewayUseCase,
    GetGatewayUseCase,
    ListGatewaysUseCase,
    UpdateGatewayUseCase,
    DeleteGatewayUseCase,
  ],
  exports: [
    CreateGatewayUseCase,
    GetGatewayUseCase,
    ListGatewaysUseCase,
    UpdateGatewayUseCase,
    DeleteGatewayUseCase,
  ],
})
export class GatewaysModule {}
