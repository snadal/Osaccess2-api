import { Module } from '@nestjs/common';
import { DeleteGatewayController } from 'src/modules/core/gateway/commands/delete-gateway/delete-gateway.controller';
import { DeleteGatewayUseCase } from 'src/modules/core/gateway/commands/delete-gateway/delete-gateway.use-case';
import { PostGatewayController } from 'src/modules/core/gateway/commands/post-gateway/post-gateway.controller';
import { PostGatewayUseCase } from 'src/modules/core/gateway/commands/post-gateway/post-gateway.use-case';
import { PutGatewayController } from 'src/modules/core/gateway/commands/put-gateway/put-gateway.controller';
import { PutGatewayUseCase } from 'src/modules/core/gateway/commands/put-gateway/put-gateway.use-case';
import { GetGatewayController } from 'src/modules/core/gateway/queries/get-gateway/get-gateway.controller';
import { GetGatewayUseCase } from 'src/modules/core/gateway/queries/get-gateway/get-gateway.use-case';
import { GetGatewayListController } from 'src/modules/core/gateway/queries/get-gateway-list/get-gateway-list.controller';
import { GetGatewayListUseCase } from 'src/modules/core/gateway/queries/get-gateway-list/get-gateway-list.user-case';
import { GatewaySlotModule } from 'src/modules/core/gateway-slot/gateway-slot.module';
import { RepositoryModule } from 'src/modules/repository/repository.module';
import { ConsoleLoggerModule } from 'src/shared/logging/console-logger/console-logger.module';

@Module({
  imports: [RepositoryModule, ConsoleLoggerModule, GatewaySlotModule],
  controllers: [
    GetGatewayListController,
    GetGatewayController,
    PostGatewayController,
    DeleteGatewayController,
    PutGatewayController,
  ],
  providers: [
    GetGatewayListUseCase,
    GetGatewayUseCase,
    PostGatewayUseCase,
    DeleteGatewayUseCase,
    PutGatewayUseCase,
  ],
  exports: [
    GetGatewayListUseCase,
    GetGatewayUseCase,
    PostGatewayUseCase,
    DeleteGatewayUseCase,
    PutGatewayUseCase,
  ],
})
export class GatewayModule {}
