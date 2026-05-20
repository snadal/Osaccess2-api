import { Module } from '@nestjs/common';

import { UpkeyOmnilockCardsModule } from './cards/upkey-omnilock-cards.module';
import { UpkeyOmnilockGatewaysModule } from './gateways/upkey-omnilock-gateways.module';
import { UpkeyOmnilockLocksModule } from './locks/upkey-omnilock-locks.module';
import { UpkeyOmnilockPasswordsModule } from './passwords/upkey-omnilock-passwords.module';

@Module({
  imports: [
    UpkeyOmnilockLocksModule,
    UpkeyOmnilockPasswordsModule,
    UpkeyOmnilockGatewaysModule,
    UpkeyOmnilockCardsModule,
  ],
  exports: [
    UpkeyOmnilockLocksModule,
    UpkeyOmnilockPasswordsModule,
    UpkeyOmnilockGatewaysModule,
    UpkeyOmnilockCardsModule,
  ],
})
export class UpkeyOmnilockModule {}
