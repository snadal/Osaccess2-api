import { Module } from '@nestjs/common';
import { CreateGatewaySlotController } from 'src/modules/core/facilities/gateway-slots/use-cases/create-gateway-slot/create-gateway-slot.controller';
import { CreateGatewaySlotUseCase } from 'src/modules/core/facilities/gateway-slots/use-cases/create-gateway-slot/create-gateway-slot.use-case';
import { DeleteGatewaySlotController } from 'src/modules/core/facilities/gateway-slots/use-cases/delete-gateway-slot/delete-gateway-slot.controller';
import { DeleteGatewaySlotUseCase } from 'src/modules/core/facilities/gateway-slots/use-cases/delete-gateway-slot/delete-gateway-slot.use-case';
import { GetGatewaySlotController } from 'src/modules/core/facilities/gateway-slots/use-cases/get-gateway-slot/get-gateway-slot.controller';
import { GetGatewaySlotUseCase } from 'src/modules/core/facilities/gateway-slots/use-cases/get-gateway-slot/get-gateway-slot.use-case';
import { ListGatewaySlotsController } from 'src/modules/core/facilities/gateway-slots/use-cases/list-gateway-slots/list-gateway-slots.controller';
import { ListGatewaySlotsUseCase } from 'src/modules/core/facilities/gateway-slots/use-cases/list-gateway-slots/list-gateway-slots.use-case';
import { UpdateGatewaySlotController } from 'src/modules/core/facilities/gateway-slots/use-cases/update-gateway-slot/update-gateway-slot.controller';
import { UpdateGatewaySlotUseCase } from 'src/modules/core/facilities/gateway-slots/use-cases/update-gateway-slot/update-gateway-slot.use-case';
import { RepositoryModule } from 'src/modules/repository/repository.module';
import { ConsoleLoggerModule } from 'src/shared/logging/console-logger/console-logger.module';

@Module({
  imports: [RepositoryModule, ConsoleLoggerModule],
  controllers: [
    CreateGatewaySlotController,
    GetGatewaySlotController,
    ListGatewaySlotsController,
    UpdateGatewaySlotController,
    DeleteGatewaySlotController,
  ],
  providers: [
    CreateGatewaySlotUseCase,
    GetGatewaySlotUseCase,
    ListGatewaySlotsUseCase,
    UpdateGatewaySlotUseCase,
    DeleteGatewaySlotUseCase,
  ],
  exports: [
    CreateGatewaySlotUseCase,
    GetGatewaySlotUseCase,
    ListGatewaySlotsUseCase,
    UpdateGatewaySlotUseCase,
    DeleteGatewaySlotUseCase,
  ],
})
export class GatewaySlotsModule {}
