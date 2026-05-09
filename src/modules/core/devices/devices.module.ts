import { Module } from '@nestjs/common';

import { CardReadersModule } from './card-readers/card-readers.module';
import { GatewaysModule } from './gateways/gateways.module';
import { LocksModule } from './locks/locks.module';

@Module({
  imports: [CardReadersModule, GatewaysModule, LocksModule],
  exports: [CardReadersModule, GatewaysModule, LocksModule],
})
export class DevicesModule {}
