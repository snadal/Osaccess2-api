import { Module } from '@nestjs/common';
import { GetOmnilockCredentialsController } from 'src/modules/integrations/omnilock/manager/get-omnilock-credentials/get-omnilock-credentials.controller';
import { GetOmnilockCredentialsUseCase } from 'src/modules/integrations/omnilock/manager/get-omnilock-credentials/get-omnilock-credentials.use-case';
import { OmnilockSigninModule } from 'src/modules/integrations/omnilock/signin/omnilock-signin.module';
import { ConsoleLoggerModule } from 'src/shared/logging/console-logger/console-logger.module';

@Module({
  imports: [OmnilockSigninModule, ConsoleLoggerModule],
  controllers: [GetOmnilockCredentialsController],
  providers: [GetOmnilockCredentialsUseCase],
  exports: [GetOmnilockCredentialsUseCase],
})
export class OmnilockManagerModule {}
