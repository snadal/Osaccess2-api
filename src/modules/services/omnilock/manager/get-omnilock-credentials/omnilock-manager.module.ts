import { Module, forwardRef } from '@nestjs/common';
import { LogModule } from 'src/modules/core/log/log.module';
import { GetOmnilockCredentialsController } from './get-omnilock-credentials.controller';
import { GetOmnilockCredentialsUseCase } from './get-omnilock-credentials.use-case';
import { TenantModule } from 'src/modules/core/tenant/tenant.module';
import { OmnilockSigninModule } from '../../signin/omnilock-signin.module';

@Module({
  imports: [forwardRef(() => TenantModule), OmnilockSigninModule, LogModule],
  controllers: [GetOmnilockCredentialsController],
  providers: [GetOmnilockCredentialsUseCase],
  exports: [GetOmnilockCredentialsUseCase],
})
export class OmnilockManagerModule {}
