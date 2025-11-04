import { Module } from '@nestjs/common';
import { LogModule } from 'src/modules/core/log/log.module';
import { GetOmnilockCredentialsController } from 'src/modules/integrations/omnilock/manager/get-omnilock-credentials/get-omnilock-credentials.controller';
import { GetOmnilockCredentialsUseCase } from 'src/modules/integrations/omnilock/manager/get-omnilock-credentials/get-omnilock-credentials.use-case';
import { OmnilockSigninModule } from 'src/modules/integrations/omnilock/signin/omnilock-signin.module';

@Module({
  imports: [OmnilockSigninModule, LogModule],
  controllers: [GetOmnilockCredentialsController],
  providers: [GetOmnilockCredentialsUseCase],
  exports: [GetOmnilockCredentialsUseCase],
})
export class OmnilockManagerModule {}
