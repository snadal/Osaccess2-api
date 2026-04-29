import { Module } from '@nestjs/common';
import { HttpLogsModule } from 'src/modules/core/observability/http-logs/http-logs.module';
// import { OmnilockLoginController } from 'src/modules/integrations/omnilock/modules/signin/use-cases/omnilock-login/omnilock-login.controller';
import { OmnilockLoginUseCase } from 'src/modules/integrations/omnilock/modules/signin/use-cases/omnilock-login/omnilock-login.use-case';

@Module({
  imports: [HttpLogsModule],
  // controllers: [OmnilockLoginController],
  controllers: [],
  providers: [OmnilockLoginUseCase],
  exports: [OmnilockLoginUseCase],
})
export class OmnilockSigninModule {}
