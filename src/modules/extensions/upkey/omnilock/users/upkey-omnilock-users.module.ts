import { Module } from '@nestjs/common';
import { OmnilockUsersModule } from 'src/modules/integrations/omnilock/modules/users/omnilock-users.module';
import { OmnilockSharedModule } from 'src/modules/integrations/omnilock/shared/omnilock-shared.module';

import { UpkeyGetOmnilockUserUidController } from './use-cases/upkey-get-omnilock-user-uid/upkey-get-omnilock-user-uid.controller';
import { UpkeyGetOmnilockUserUidUseCase } from './use-cases/upkey-get-omnilock-user-uid/upkey-get-omnilock-user-uid.use-case';

@Module({
  imports: [OmnilockSharedModule, OmnilockUsersModule],
  controllers: [UpkeyGetOmnilockUserUidController],
  providers: [UpkeyGetOmnilockUserUidUseCase],
  exports: [UpkeyGetOmnilockUserUidUseCase],
})
export class UpkeyOmnilockUsersModule {}
