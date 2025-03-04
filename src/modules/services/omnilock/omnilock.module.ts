import { Module } from '@nestjs/common';
import { OmnilockLockModule } from './lock/omnilock-lock.module';
import { OmnilockSigninModule } from './signin/omnilock-signin.module';
import { OmnilockPasswordModule } from './password/omnilock-password.module';

@Module({
  imports: [OmnilockSigninModule, OmnilockLockModule, OmnilockPasswordModule],
  controllers: [],
  providers: [],
  exports: [OmnilockSigninModule, OmnilockLockModule, OmnilockPasswordModule],
})
export class OmnilockModule {}
