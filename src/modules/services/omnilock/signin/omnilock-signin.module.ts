import { Module } from '@nestjs/common';
import { GetOmnilockSigninTokenController } from './get-omnilock-signin-token/get-omnilock-signin-token.controller';
import { GetOmnilockSigninTokenUseCase } from './get-omnilock-signin-token/get-omnilock-signin-token.use-case';
import { LogModule } from 'src/modules/core/log/log.module';

@Module({
  imports: [LogModule],
  controllers: [GetOmnilockSigninTokenController],
  providers: [GetOmnilockSigninTokenUseCase],
  exports: [GetOmnilockSigninTokenUseCase],
})
export class OmnilockSigninModule {}
