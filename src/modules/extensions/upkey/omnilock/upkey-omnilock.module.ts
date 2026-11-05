import { Module } from '@nestjs/common';

import { UpkeyOmnilockCardsModule } from './cards/upkey-omnilock-cards.module';
import { UpkeyOmnilockClientsModule } from './clients/upkey-omnilock-clients.module';
import { UpkeyOmnilockGatewaysModule } from './gateways/upkey-omnilock-gateways.module';
import { UpkeyOmnilockLocksModule } from './locks/upkey-omnilock-locks.module';
import { UpkeyOmnilockPasswordsModule } from './passwords/upkey-omnilock-passwords.module';
import { UpkeyOmnilockUsersModule } from './users/upkey-omnilock-users.module';

@Module({
  imports: [
    UpkeyOmnilockLocksModule,
    UpkeyOmnilockPasswordsModule,
    UpkeyOmnilockGatewaysModule,
    UpkeyOmnilockCardsModule,
    UpkeyOmnilockClientsModule,
    UpkeyOmnilockUsersModule,
  ],
  exports: [
    UpkeyOmnilockLocksModule,
    UpkeyOmnilockPasswordsModule,
    UpkeyOmnilockGatewaysModule,
    UpkeyOmnilockCardsModule,
    UpkeyOmnilockClientsModule,
    UpkeyOmnilockUsersModule,
  ],
})
export class UpkeyOmnilockModule {}
