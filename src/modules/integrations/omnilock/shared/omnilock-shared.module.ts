import { Module } from '@nestjs/common';
import { OmnilockSigninModule } from 'src/modules/integrations/omnilock/modules/signin/omnilock-signin.module';

import { OmnilockGetCredentialsController } from './omnilock-get-credentials/omnilock-get-credentials.controller';
import { OmnilockGetCredentialsUseCase } from './omnilock-get-credentials/omnilock-get-credentials.use-case';
import { OmnilockHttpClientController } from './omnilock-http-client/omnilock-http-client.controller';
import { OmnilockHttpClientUseCase } from './omnilock-http-client/omnilock-http-client.use-case';

@Module({
  imports: [OmnilockSigninModule],
  controllers: [OmnilockGetCredentialsController, OmnilockHttpClientController],
  providers: [OmnilockGetCredentialsUseCase, OmnilockHttpClientUseCase],
  exports: [OmnilockGetCredentialsUseCase, OmnilockHttpClientUseCase],
})
export class OmnilockSharedModule {}
