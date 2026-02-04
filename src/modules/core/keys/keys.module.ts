import { forwardRef, Module } from '@nestjs/common';
import { ExtensionSettingsModule } from 'src/modules/core/extension-settings/extension-settings.module';
import { LockSlotsModule } from 'src/modules/core/lock-slots/lock-slots.module';
import { MethodsModule } from 'src/modules/core/methods/methods.module';
import { PermissionsModule } from 'src/modules/core/permissions/permissions.module';
import { UsersModule } from 'src/modules/core/users/users.module';
import { AWSModule } from 'src/modules/integrations/aws/aws.module';
import { OmnilockModule } from 'src/modules/integrations/omnilock/omnilock.module';
import { RepositoryModule } from 'src/modules/repository/repository.module';
import { ConsoleLoggerModule } from 'src/shared/logging/console-logger/console-logger.module';

import { CreateKeycardDataOnLockController } from './models/keycard-data-on-lock/create-keycard-data-on-lock/create-keycard-data-on-lock.controller';
import { CreateKeycardDataOnLockUseCase } from './models/keycard-data-on-lock/create-keycard-data-on-lock/create-keycard-data-on-lock.use-case';
import { DeleteKeycardDataOnLockController } from './models/keycard-data-on-lock/delete-keycard-data-on-lock/delete-keycard-data-on-lock.controller';
import { DeleteKeycardDataOnLockUseCase } from './models/keycard-data-on-lock/delete-keycard-data-on-lock/delete-keycard-data-on-lock.use-case';
import { CreatePinCodeController } from './models/pin-code/create-pin-code/create-pin-code.controller';
import { CreatePinCodeUseCase } from './models/pin-code/create-pin-code/create-pin-code.use-case';
import { DeletePinCodeController } from './models/pin-code/delete-pin-code/delete-pin-code.controller';
import { DeletePinCodeUseCase } from './models/pin-code/delete-pin-code/delete-pin-code.use-case';
import { CreateMobileKeyController } from './models/mobile-key/create-mobile-key/create-mobile-key.controller';
import { CreateMobileKeyUseCase } from './models/mobile-key/create-mobile-key/create-mobile-key.use-case';
import { DeleteMobileKeyController } from './models/mobile-key/delete-mobile-key/delete-mobile-key.controller';
import { DeleteMobileKeyUseCase } from './models/mobile-key/delete-mobile-key/delete-mobile-key.use-case';
import { CreateKeyController } from './use-cases/create-key/create-key.controller';
import { CreateKeyUseCase } from './use-cases/create-key/create-key.use-case';
import { DeleteKeyController } from './use-cases/delete-key/delete-key.controller';
import { DeleteKeyUseCase } from './use-cases/delete-key/delete-key.use-case';
import { GetKeyController } from './use-cases/get-key/get-key.controller';
import { GetKeyUseCase } from './use-cases/get-key/get-key.use-case';
import { ListKeysController } from './use-cases/list-keys/list-keys.controller';
import { ListKeysUseCase } from './use-cases/list-keys/list-keys.use-case';
import { UpdateKeyController } from './use-cases/update-key/update-key.controller';
import { UpdateKeyUseCase } from './use-cases/update-key/update-key.use-case';

@Module({
  imports: [
    RepositoryModule,
    forwardRef(() => MethodsModule),
    LockSlotsModule,
    OmnilockModule,
    AWSModule,
    ConsoleLoggerModule,
    ExtensionSettingsModule,
    PermissionsModule,
    UsersModule,
  ],
  controllers: [
    CreateKeyController,
    GetKeyController,
    ListKeysController,
    UpdateKeyController,
    DeleteKeyController,
    CreateMobileKeyController,
    DeleteMobileKeyController,
    CreateKeycardDataOnLockController,
    DeleteKeycardDataOnLockController,
    CreatePinCodeController,
    DeletePinCodeController,
  ],
  providers: [
    CreateMobileKeyUseCase,
    DeleteMobileKeyUseCase,
    CreateKeycardDataOnLockUseCase,
    DeleteKeycardDataOnLockUseCase,
    CreatePinCodeUseCase,
    DeletePinCodeUseCase,
    CreateKeyUseCase,
    GetKeyUseCase,
    ListKeysUseCase,
    UpdateKeyUseCase,
    DeleteKeyUseCase,
  ],
  exports: [
    CreateMobileKeyUseCase,
    DeleteMobileKeyUseCase,
    CreateKeycardDataOnLockUseCase,
    DeleteKeycardDataOnLockUseCase,
    CreatePinCodeUseCase,
    DeletePinCodeUseCase,
    CreateKeyUseCase,
    GetKeyUseCase,
    ListKeysUseCase,
    UpdateKeyUseCase,
    DeleteKeyUseCase,
  ],
})
export class KeysModule {}
