import { Module } from '@nestjs/common';
import { OmnilockUsersModule } from 'src/modules/integrations/omnilock/modules/users/omnilock-users.module';
import { OmnilockSharedModule } from 'src/modules/integrations/omnilock/shared/omnilock-shared.module';

import { UpkeyGetOmnilockUserPasswordController } from './use-cases/upkey-get-omnilock-user-password/upkey-get-omnilock-user-password.controller';
import { UpkeyGetOmnilockUserPasswordUseCase } from './use-cases/upkey-get-omnilock-user-password/upkey-get-omnilock-user-password.use-case';
import { UpkeyGetOmnilockUserUidController } from './use-cases/upkey-get-omnilock-user-uid/upkey-get-omnilock-user-uid.controller';
import { UpkeyGetOmnilockUserUidUseCase } from './use-cases/upkey-get-omnilock-user-uid/upkey-get-omnilock-user-uid.use-case';

@Module({
  imports: [OmnilockSharedModule, OmnilockUsersModule],
  controllers: [
    UpkeyGetOmnilockUserUidController,
    UpkeyGetOmnilockUserPasswordController,
  ],
  providers: [
    UpkeyGetOmnilockUserUidUseCase,
    UpkeyGetOmnilockUserPasswordUseCase,
  ],
  exports: [
    UpkeyGetOmnilockUserUidUseCase,
    UpkeyGetOmnilockUserPasswordUseCase,
  ],
})
export class UpkeyOmnilockUsersModule {}
