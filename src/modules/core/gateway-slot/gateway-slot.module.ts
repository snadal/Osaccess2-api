import { Module } from '@nestjs/common';
import { GetGatewaySlotListController } from './queries/get-gateway-slot-list/get-gateway-slot-list.controller';
import { GetGatewaySlotController } from './queries/get-gateway-slot/get-gateway-slot.controller';
import { PostGatewaySlotController } from './commands/post-gateway-slot/post-gateway-slot.controller';
import { LogModule } from '../log/log.module';
import { GetGatewaySlotListUseCase } from './queries/get-gateway-slot-list/get-gateway-slot-list.user-case';
import { GetGatewaySlotUseCase } from './queries/get-gateway-slot/get-gateway-slot.use-case';
import { PostGatewaySlotUseCase } from './commands/post-gateway-slot/post-gateway-slot.use-case';
import { DeleteGatewaySlotController } from './commands/delete-gateway-slot/delete-gateway-slot.controller';
import { DeleteGatewaySlotUseCase } from './commands/delete-gateway-slot/delete-gateway-slot.use-case';
import { PutGatewaySlotController } from './commands/put-gateway-slot/put-gateway-slot.controller';
import { PutGatewaySlotUseCase } from './commands/put-gateway-slot/put-gateway-slot.use-case';
import { RepositoryModule } from 'src/modules/repository/repository.module';

@Module({
  imports: [RepositoryModule, LogModule],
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
