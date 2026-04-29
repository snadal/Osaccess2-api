import { Module } from '@nestjs/common';
import { OmnilockCreatePasswordUseCase } from 'src/modules/integrations/omnilock/modules/passwords/use-cases/omnilock-create-password/omnilock-create-password.use-case';
import { OmnilockDeletePasswordUseCase } from 'src/modules/integrations/omnilock/modules/passwords/use-cases/omnilock-delete-password/omnilock-delete-password.use-case';
import { OmnilockSharedModule } from 'src/modules/integrations/omnilock/shared/omnilock-shared.module';

// import { OmnilockCreatePasswordController } from './use-cases/omnilock-create-password/omnilock-create-password.controller';
// import { OmnilockDeletePasswordController } from './use-cases/omnilock-delete-password/omnilock-delete-password.controller';

@Module({
  imports: [OmnilockSharedModule],
  // controllers: [
  //   OmnilockCreatePasswordController,
  //   OmnilockDeletePasswordController,
  // ],
  controllers: [],
  providers: [OmnilockCreatePasswordUseCase, OmnilockDeletePasswordUseCase],
  exports: [OmnilockCreatePasswordUseCase, OmnilockDeletePasswordUseCase],
})
export class OmnilockPasswordsModule {}
