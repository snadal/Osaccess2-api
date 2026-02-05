import { Module } from '@nestjs/common';
import { OmnilockLoginController } from 'src/modules/integrations/omnilock/modules/signin/use-cases/omnilock-login/omnilock-login.controller';
import { OmnilockLoginUseCase } from 'src/modules/integrations/omnilock/modules/signin/use-cases/omnilock-login/omnilock-login.use-case';

@Module({
  imports: [],
  controllers: [OmnilockLoginController],
  providers: [OmnilockLoginUseCase],
  exports: [OmnilockLoginUseCase],
})
export class OmnilockSigninModule {}
