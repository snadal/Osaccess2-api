import { Module } from '@nestjs/common';
import { OmnilockCardModule } from 'src/modules/integrations/omnilock/card/omnilock-card.module';
import { OmnilockClientModule } from 'src/modules/integrations/omnilock/client/omnilock-client.module';
import { OmnilockGatewayModule } from 'src/modules/integrations/omnilock/gateway/omnilock-gateway.module';
import { OmnilockKeyModule } from 'src/modules/integrations/omnilock/key/omnilock-key.module';
import { OmnilockLockModule } from 'src/modules/integrations/omnilock/lock/omnilock-lock.module';
import { OmnilockManagerModule } from 'src/modules/integrations/omnilock/manager/get-omnilock-credentials/omnilock-manager.module';
import { OmnilockPasswordModule } from 'src/modules/integrations/omnilock/password/omnilock-password.module';
import { OmnilockSigninModule } from 'src/modules/integrations/omnilock/signin/omnilock-signin.module';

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
