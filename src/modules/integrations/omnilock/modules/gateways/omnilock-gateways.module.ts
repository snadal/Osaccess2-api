import { Module } from '@nestjs/common';

import { OmnilockSharedModule } from '../../shared/omnilock-shared.module';
import { OmnilockListGatewaysController } from './use-cases/omnilock-list-gateways/omnilock-list-gateways.controller';
import { OmnilockListGatewaysUseCase } from './use-cases/omnilock-list-gateways/omnilock-list-gateways.use-case';

@Module({
  imports: [OmnilockSharedModule],
  controllers: [OmnilockListGatewaysController],
  providers: [OmnilockListGatewaysUseCase],
  exports: [OmnilockListGatewaysUseCase],
})
export class OmnilockGatewaysModule {}
