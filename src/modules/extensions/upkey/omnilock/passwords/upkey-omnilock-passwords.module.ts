import { Module } from '@nestjs/common';
import { OmnilockLocksModule } from 'src/modules/integrations/omnilock/modules/locks/omnilock-locks.module';
import { OmnilockPasswordsModule } from 'src/modules/integrations/omnilock/modules/passwords/omnilock-passwords.module';
import { OmnilockSharedModule } from 'src/modules/integrations/omnilock/shared/omnilock-shared.module';

import { UpkeyDeleteOmnilockLockPasswordController } from './use-cases/upkey-delete-omnilock-lock-password/upkey-delete-omnilock-lock-password.controller';
import { UpkeyDeleteOmnilockLockPasswordUseCase } from './use-cases/upkey-delete-omnilock-lock-password/upkey-delete-omnilock-lock-password.use-case';
import { UpkeyListOmnilockLockPasswordsController } from './use-cases/upkey-list-omnilock-lock-passwords/upkey-list-omnilock-lock-passwords.controller';
import { UpkeyListOmnilockLockPasswordsUseCase } from './use-cases/upkey-list-omnilock-lock-passwords/upkey-list-omnilock-lock-passwords.use-case';

@Module({
  imports: [OmnilockSharedModule, OmnilockLocksModule, OmnilockPasswordsModule],
  controllers: [
    UpkeyListOmnilockLockPasswordsController,
    UpkeyDeleteOmnilockLockPasswordController,
  ],
  providers: [
    UpkeyListOmnilockLockPasswordsUseCase,
    UpkeyDeleteOmnilockLockPasswordUseCase,
  ],
  exports: [
    UpkeyListOmnilockLockPasswordsUseCase,
    UpkeyDeleteOmnilockLockPasswordUseCase,
  ],
})
export class UpkeyOmnilockPasswordsModule {}
