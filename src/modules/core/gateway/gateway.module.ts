import { Module } from '@nestjs/common';
import { LogModule } from '../log/log.module';
import { GetGatewayListController } from './queries/get-gateway-list/get-gateway-list.controller';
import { GetGatewayController } from './queries/get-gateway/get-gateway.controller';
import { PostGatewayController } from './commands/post-gateway/post-gateway.controller';
import { GetGatewayUseCase } from './queries/get-gateway/get-gateway.use-case';
import { GetGatewayListUseCase } from './queries/get-gateway-list/get-gateway-list.user-case';
import { PostGatewayUseCase } from './commands/post-gateway/post-gateway.use-case';
import { DeleteGatewayController } from './commands/delete-gateway/delete-gateway.controller';
import { DeleteGatewayUseCase } from './commands/delete-gateway/delete-gateway.use-case';
import { PutGatewayController } from './commands/put-gateway/put-gateway.controller';
import { PutGatewayUseCase } from './commands/put-gateway/put-gateway.use-case';
import { RepositoryModule } from 'src/modules/repository/repository.module';
import { GatewaySlotModule } from '../gateway-slot/gateway-slot.module';

@Module({
  imports: [RepositoryModule, LogModule, GatewaySlotModule],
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
