import { Module } from '@nestjs/common';

import { OmnilockCardsModule } from './modules/cards/omnilock-cards.module';
import { OmnilockClientsModule } from './modules/clients/omnilock-clients.module';
import { OmnilockGatewaysModule } from './modules/gateways/omnilock-gateways.module';
import { OmnilockKeysModule } from './modules/keys/omnilock-keys.module';
import { OmnilockLocksModule } from './modules/locks/omnilock-locks.module';
import { OmnilockPasswordsModule } from './modules/passwords/omnilock-passwords.module';
import { OmnilockSigninModule } from './modules/signin/omnilock-signin.module';
import { OmnilockUsersModule } from './modules/users/omnilock-users.module';
import { OmnilockSharedModule } from './shared/omnilock-shared.module';

@Module({
  imports: [
    OmnilockSharedModule,
    OmnilockSigninModule,
    OmnilockClientsModule,
    OmnilockUsersModule,
    OmnilockLocksModule,
    OmnilockGatewaysModule,
    OmnilockCardsModule,
    OmnilockKeysModule,
    OmnilockPasswordsModule,
  ],
  controllers: [],
  providers: [],
  exports: [
    OmnilockSharedModule,
    OmnilockSigninModule,
    OmnilockClientsModule,
    OmnilockUsersModule,
    OmnilockLocksModule,
    OmnilockGatewaysModule,
    OmnilockCardsModule,
    OmnilockKeysModule,
    OmnilockPasswordsModule,
  ],
})
export class OmnilockModule {}
