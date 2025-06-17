import { Module } from '@nestjs/common';
import { GetGatewaySlotListController } from './queries/get-gateway-slot-list/get-gateway-slot-list.controller';
import { GetGatewaySlotController } from './queries/get-geteway-slot/get-gateway-slot.controller';
import { PostGatewaySlotController } from './command/post-gateway-slot/post-gateway-slot.controller';
import { TenantModule } from '../tenant/tenant.module';
import { LogModule } from '../log/log.module';
import { GetGatewaySlotListUseCase } from './queries/get-gateway-slot-list/get-gateway-slot-list.user-case';
import { GetGatewaySlotUseCase } from './queries/get-geteway-slot/get-gateway-slot.use-case';
import { PostGatewaySlotUseCase } from './command/post-gateway-slot/post-gateway-slot.use-case';

@Module({
  imports: [TenantModule, LogModule],
  controllers: [
    GetGatewaySlotListController, 
    GetGatewaySlotController, 
    PostGatewaySlotController
  ],
  providers: [
    GetGatewaySlotListUseCase, 
    GetGatewaySlotUseCase, 
    PostGatewaySlotUseCase
  ],
  exports: [
    GetGatewaySlotListUseCase, 
    GetGatewaySlotUseCase, 
    PostGatewaySlotUseCase
  ],
})
export class GatewaySlotModule {}
