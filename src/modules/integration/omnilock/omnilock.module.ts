import { Module } from '@nestjs/common';
import { OmnilockLockModule } from './lock/omnilock-lock.module';
import { OmnilockSigninModule } from './signin/omnilock-signin.module';
import { OmnilockPasswordModule } from './password/omnilock-password.module';
import { OmnilockCardModule } from './card/omnilock-card.module';
import { OmnilockGatewayModule } from './gateway/omnilock-gateway.module';
import { OmnilockClientModule } from './client/omnilock-client.module';
import { OmnilockManagerModule } from './manager/get-omnilock-credentials/omnilock-manager.module';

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
