import { Module } from '@nestjs/common';
import { OmnilockCardModule } from 'src/modules/integration/omnilock/card/omnilock-card.module';
import { OmnilockClientModule } from 'src/modules/integration/omnilock/client/omnilock-client.module';
import { OmnilockGatewayModule } from 'src/modules/integration/omnilock/gateway/omnilock-gateway.module';
import { OmnilockKeyModule } from 'src/modules/integration/omnilock/key/omnilock-key.module';
import { OmnilockLockModule } from 'src/modules/integration/omnilock/lock/omnilock-lock.module';
import { OmnilockManagerModule } from 'src/modules/integration/omnilock/manager/get-omnilock-credentials/omnilock-manager.module';
import { OmnilockPasswordModule } from 'src/modules/integration/omnilock/password/omnilock-password.module';
import { OmnilockSigninModule } from 'src/modules/integration/omnilock/signin/omnilock-signin.module';

import { OmnilockUserModule } from './user/omnilock-user.module';

@Module({
  imports: [
    OmnilockSigninModule,
    OmnilockCardModule,
    OmnilockLockModule,
    OmnilockKeyModule,
    OmnilockPasswordModule,
    OmnilockGatewayModule,
    OmnilockManagerModule,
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
    OmnilockManagerModule,
    OmnilockClientModule,
    OmnilockUserModule,
  ],
})
export class OmnilockModule {}
