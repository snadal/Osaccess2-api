import { forwardRef, Module } from '@nestjs/common';
import { TenantModule } from '../tenant/tenant.module';
import { GatewaySlotModule } from '../gateway-slot/gateway-slot.module';
import { GetGatewayController } from './queries/get-geteway/get-gateway.controller';
import { PostGatewayController } from './commands/post-gateway/post-gateway.controller';
import { GetGatewayUseCase } from './queries/get-geteway/get-gateway.use-case';
import { GetGatewayListUseCase } from './queries/get-gateway-list/get-gateway-list.user-case';
import { PostGatewayUseCase } from './commands/post-gateway/post-gateway.use-case';
import { DeleteGatewayController } from './commands/delete-gateway/delete-gateway.controller';
import { DeleteGatewayUseCase } from './commands/delete-gateway/delete-gateway.use-case';
// import { GatewayController } from './commands/post-gateway/post-geteway.controller';
// import { GatewayService } from './commands/post-gateway/post-geteway.use-case';
import { GetGatewayListController } from './queries/get-gateway-list/get-gateway-list.controller';
import { LogModule } from '../log/log.module';

@Module({
  imports: [TenantModule, LogModule],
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
