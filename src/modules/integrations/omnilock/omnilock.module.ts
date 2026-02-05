import { Module } from '@nestjs/common';

import { OmnilockCardModule } from './modules/card/omnilock-card.module';
import { OmnilockClientModule } from './modules/client/omnilock-client.module';
import { OmnilockGatewayModule } from './to-update/gateway/omnilock-gateway.module';
import { OmnilockKeyModule } from 'src/modules/integrations/omnilock/to-update/key/omnilock-key.module';
import { OmnilockLockModule } from './modules/lock/omnilock-lock.module';
import { OmnilockPasswordModule } from './to-update/password/omnilock-password.module';
import { OmnilockSigninModule } from './modules/signin/omnilock-signin.module';
import { OmnilockUserModule } from './modules/user/omnilock-user.module';
import { OmnilockSharedModule } from './shared/omnilock-shared.module';

@Module({
  imports: [
    OmnilockSigninModule,
    OmnilockCardModule,
    OmnilockLockModule,
    OmnilockKeyModule,
    OmnilockPasswordModule,
    OmnilockGatewayModule,
    OmnilockSharedModule,
    OmnilockClientModule,
    OmnilockUserModule,
  ],
  controllers: [],
  providers: [],
  exports: [
    OmnilockSigninModule,
    OmnilockLockModule,
    OmnilockKeyModule,
    OmnilockPasswordModule,
    OmnilockCardModule,
    OmnilockGatewayModule,
    OmnilockSharedModule,
    OmnilockClientModule,
    OmnilockUserModule,
  ],
})
export class OmnilockModule {}
