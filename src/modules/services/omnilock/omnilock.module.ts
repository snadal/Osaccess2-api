import { Module } from '@nestjs/common';
import { OmnilockLockModule } from './lock/omnilock-lock.module';
import { OmnilockSigninModule } from './signin/omnilock-signin.module';
import { OmnilockPasswordModule } from './password/omnilock-password.module';
import { OmnilockCardModule } from './card/omnilock-card.module';
import { OmnilockGatewayModule } from './gateway/omnilock-gateway.module';

@Module({
  imports: [
    OmnilockSigninModule,
    OmnilockCardModule,
    OmnilockLockModule,
    OmnilockPasswordModule,
    OmnilockGatewayModule,
  ],
  controllers: [],
  providers: [],
  exports: [
    OmnilockSigninModule,
    OmnilockLockModule,
    OmnilockPasswordModule,
    OmnilockCardModule,
    OmnilockGatewayModule,
  ],
})
export class OmnilockModule {}
