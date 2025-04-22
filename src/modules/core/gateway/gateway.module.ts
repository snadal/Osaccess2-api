import { Module } from '@nestjs/common';
import { TenantModule } from '../tenant/tenant.module';
import { GetGatewayListController } from './queries/get-gateway-list/get-geteway-list.controller';
import { GetGatewayListUseCase } from './queries/get-gateway-list/get-gateway-list.user-case';



@Module({
  imports: [TenantModule],
  controllers: [GetGatewayListController],
  providers: [GetGatewayListUseCase],
  exports: [GetGatewayListUseCase],
})
export class GatewayModule {}
