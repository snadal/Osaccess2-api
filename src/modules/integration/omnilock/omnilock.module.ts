import { Module } from '@nestjs/common';
import { OmnilockCardModule } from 'src/modules/integration/omnilock/card/omnilock-card.module';
import { OmnilockClientModule } from 'src/modules/integration/omnilock/client/omnilock-client.module';
import { OmnilockGatewayModule } from 'src/modules/integration/omnilock/gateway/omnilock-gateway.module';
import { OmnilockLockModule } from 'src/modules/integration/omnilock/lock/omnilock-lock.module';
import { OmnilockManagerModule } from 'src/modules/integration/omnilock/manager/get-omnilock-credentials/omnilock-manager.module';
import { OmnilockPasswordModule } from 'src/modules/integration/omnilock/password/omnilock-password.module';
import { OmnilockSigninModule } from 'src/modules/integration/omnilock/signin/omnilock-signin.module';

@Module({
  imports: [
    OmnilockSigninModule,
    OmnilockCardModule,
    OmnilockLockModule,
    OmnilockPasswordModule,
    OmnilockGatewayModule,
    OmnilockManagerModule,
    OmnilockClientModule,
  ],
  controllers: [],
  providers: [],
  exports: [
    OmnilockSigninModule,
    OmnilockLockModule,
    OmnilockPasswordModule,
    OmnilockCardModule,
    OmnilockGatewayModule,
    OmnilockManagerModule,
    OmnilockClientModule,
  ],
})
export class OmnilockModule {}
