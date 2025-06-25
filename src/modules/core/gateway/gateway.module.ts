import { Module } from '@nestjs/common';
import { LogModule } from '../log/log.module';
import { GetGatewayListController } from './queries/get-gateway-list/get-gateway-list.controller';
import { GetGatewayController } from './queries/get-geteway/get-gateway.controller';
import { PostGatewayController } from './command/post-gateway/post-gateway.controller';
import { GetGatewayListUseCase } from './queries/get-gateway-list/get-gateway-list.user-case';
import { GetGatewayUseCase } from './queries/get-geteway/get-gateway.use-case';
import { PostGatewayUseCase } from './command/post-gateway/post-gateway.use-case';
import { RepositoryModule } from '../repository/repository.module';

@Module({
  imports: [RepositoryModule, LogModule],
  controllers: [
    GetGatewayListController,
    GetGatewayController,
    PostGatewayController,
  ],
  providers: [GetGatewayListUseCase, GetGatewayUseCase, PostGatewayUseCase],
  exports: [GetGatewayListUseCase, GetGatewayUseCase, PostGatewayUseCase],
})
export class GatewayModule {}
