import { Module } from '@nestjs/common';
import { HttpLogsModule } from 'src/modules/core/observability/http-logs/http-logs.module';
import { OmnilockSigninModule } from 'src/modules/integrations/omnilock/modules/signin/omnilock-signin.module';

// import { OmnilockGetCredentialsController } from './omnilock-get-credentials/omnilock-get-credentials.controller';
import { OmnilockGetCredentialsUseCase } from './omnilock-get-credentials/omnilock-get-credentials.use-case';
// import { OmnilockHttpClientController } from './omnilock-http-client/omnilock-http-client.controller';
import { OmnilockHttpClientUseCase } from './omnilock-http-client/omnilock-http-client.use-case';

@Module({
  imports: [HttpLogsModule, OmnilockSigninModule],
  // controllers: [OmnilockGetCredentialsController, OmnilockHttpClientController],
  controllers: [],
  providers: [OmnilockGetCredentialsUseCase, OmnilockHttpClientUseCase],
  exports: [OmnilockGetCredentialsUseCase, OmnilockHttpClientUseCase],
})
export class OmnilockSharedModule {}
