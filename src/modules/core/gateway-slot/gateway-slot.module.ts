import { Module } from '@nestjs/common';
import { GetGatewaySlotListController } from './queries/get-gateway-slot-list/get-geteway-slot-list.controller';
import { TenantModule } from '../tenant/tenant.module';
import { GetGatewaySlotListUseCase } from './queries/get-gateway-slot-list/get-gateway-slot-list.user-case';

@Module({
  imports: [TenantModule],
  controllers: [GetGatewaySlotListController],
  providers: [GetGatewaySlotListUseCase],
  exports: [GetGatewaySlotListUseCase],
})
export class GatewaySlotModule {}
