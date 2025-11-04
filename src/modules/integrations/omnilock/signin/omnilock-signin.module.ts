import { Module } from '@nestjs/common';
import { LogModule } from 'src/modules/core/log/log.module';
import { GetOmnilockSigninTokenController } from 'src/modules/integrations/omnilock/signin/queries/get-omnilock-signin-token/get-omnilock-signin-token.controller';
import { GetOmnilockSigninTokenUseCase } from 'src/modules/integrations/omnilock/signin/queries/get-omnilock-signin-token/get-omnilock-signin-token.use-case';

@Module({
  imports: [LogModule],
  controllers: [GetOmnilockSigninTokenController],
  providers: [GetOmnilockSigninTokenUseCase],
  exports: [GetOmnilockSigninTokenUseCase],
})
export class OmnilockSigninModule {}
