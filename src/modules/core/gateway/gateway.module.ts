import { Module } from '@nestjs/common';
import { LogModule } from '../log/log.module';
import { GetGatewayListController } from './queries/get-gateway-list/get-gateway-list.controller';
import { GetGatewayController } from './queries/get-geteway/get-gateway.controller';
import { PostGatewayController } from './commands/post-gateway/post-gateway.controller';
import { GetGatewayUseCase } from './queries/get-geteway/get-gateway.use-case';
import { GetGatewayListUseCase } from './queries/get-gateway-list/get-gateway-list.user-case';
import { PostGatewayUseCase } from './commands/post-gateway/post-gateway.use-case';
import { DeleteGatewayController } from './commands/delete-gateway/delete-gateway.controller';
import { DeleteGatewayUseCase } from './commands/delete-gateway/delete-gateway.use-case';
import { RepositoryModule } from '../repository/repository.module';

@Module({
  imports: [RepositoryModule, LogModule],
  controllers: [
    GetGatewayListController,
    GetGatewayController,
    PostGatewayController,
    DeleteGatewayController,
  ],
  providers: [
    GetGatewayListUseCase,
    GetGatewayUseCase,
    PostGatewayUseCase,
    DeleteGatewayUseCase,
  ],
  exports: [
    GetGatewayListUseCase,
    GetGatewayUseCase,
    PostGatewayUseCase,
    DeleteGatewayUseCase,
  ],
})
export class GatewayModule {}
