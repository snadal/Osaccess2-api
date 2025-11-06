import { Module } from '@nestjs/common';
import { DeleteGatewaySlotController } from 'src/modules/core/gateway-slot/commands/delete-gateway-slot/delete-gateway-slot.controller';
import { DeleteGatewaySlotUseCase } from 'src/modules/core/gateway-slot/commands/delete-gateway-slot/delete-gateway-slot.use-case';
import { PostGatewaySlotController } from 'src/modules/core/gateway-slot/commands/post-gateway-slot/post-gateway-slot.controller';
import { PostGatewaySlotUseCase } from 'src/modules/core/gateway-slot/commands/post-gateway-slot/post-gateway-slot.use-case';
import { PutGatewaySlotController } from 'src/modules/core/gateway-slot/commands/put-gateway-slot/put-gateway-slot.controller';
import { PutGatewaySlotUseCase } from 'src/modules/core/gateway-slot/commands/put-gateway-slot/put-gateway-slot.use-case';
import { GetGatewaySlotController } from 'src/modules/core/gateway-slot/queries/get-gateway-slot/get-gateway-slot.controller';
import { GetGatewaySlotUseCase } from 'src/modules/core/gateway-slot/queries/get-gateway-slot/get-gateway-slot.use-case';
import { GetGatewaySlotListController } from 'src/modules/core/gateway-slot/queries/get-gateway-slot-list/get-gateway-slot-list.controller';
import { GetGatewaySlotListUseCase } from 'src/modules/core/gateway-slot/queries/get-gateway-slot-list/get-gateway-slot-list.user-case';
import { RepositoryModule } from 'src/modules/repository/repository.module';
import { ConsoleLoggerModule } from 'src/shared/logging/console-logger/console-logger.module';

@Module({
  imports: [RepositoryModule, ConsoleLoggerModule],
  controllers: [
    GetGatewaySlotListController,
    GetGatewaySlotController,
    PostGatewaySlotController,
    DeleteGatewaySlotController,
    PutGatewaySlotController,
  ],
  providers: [
    GetGatewaySlotListUseCase,
    GetGatewaySlotUseCase,
    PostGatewaySlotUseCase,
    DeleteGatewaySlotUseCase,
    PutGatewaySlotUseCase,
  ],
  exports: [
    GetGatewaySlotListUseCase,
    GetGatewaySlotUseCase,
    PostGatewaySlotUseCase,
    DeleteGatewaySlotUseCase,
    PutGatewaySlotUseCase,
  ],
})
export class GatewaySlotModule {}
