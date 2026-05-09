import { forwardRef, Module } from '@nestjs/common';
import { AccessCredentialsModule } from 'src/modules/core/access/access-credentials/access-credentials.module';
import { AccessPoliciesModule } from 'src/modules/core/access/access-policies/access-policies.module';
import { LockSlotsModule } from 'src/modules/core/facilities/infrastructure/lock-slots/lock-slots.module';
import { UsersModule } from 'src/modules/core/iam/users/users.module';
import { ExtensionSettingsModule } from 'src/modules/core/organization/extension-settings/extension-settings.module';
import { AWSModule } from 'src/modules/integrations/aws/aws.module';
import { OmnilockModule } from 'src/modules/integrations/omnilock/omnilock.module';
import { RepositoryModule } from 'src/modules/repository/repository.module';
import { ConsoleLoggerModule } from 'src/shared/logging/console-logger/console-logger.module';

// import { CreateAccessKeycardDataOnCardController } from './models/access-keycard-data-on-card/create-access-keycard-data-on-card/create-access-keycard-data-on-card.controller';
import { CreateAccessKeycardDataOnCardUseCase } from './models/access-keycard-data-on-card/create-access-keycard-data-on-card/create-access-keycard-data-on-card.use-case';
// import { DeleteAccessKeycardDataOnCardController } from './models/access-keycard-data-on-card/delete-access-keycard-data-on-card/delete-access-keycard-data-on-card.controller';
import { DeleteAccessKeycardDataOnCardUseCase } from './models/access-keycard-data-on-card/delete-access-keycard-data-on-card/delete-access-keycard-data-on-card.use-case';
// import { CreateAccessKeycardDataOnLockController } from './models/access-keycard-data-on-lock/create-access-keycard-data-on-lock/create-access-keycard-data-on-lock.controller';
import { CreateAccessKeycardDataOnLockUseCase } from './models/access-keycard-data-on-lock/create-access-keycard-data-on-lock/create-access-keycard-data-on-lock.use-case';
// import { DeleteAccessKeycardDataOnLockController } from './models/access-keycard-data-on-lock/delete-access-keycard-data-on-lock/delete-access-keycard-data-on-lock.controller';
import { DeleteAccessKeycardDataOnLockUseCase } from './models/access-keycard-data-on-lock/delete-access-keycard-data-on-lock/delete-access-keycard-data-on-lock.use-case';
// import { CreateMobileAccessKeyController } from './models/mobile-access-key/create-mobile-access-key/create-mobile-access-key.controller';
import { CreateMobileAccessKeyUseCase } from './models/mobile-access-key/create-mobile-access-key/create-mobile-access-key.use-case';
// import { DeleteMobileAccessKeyController } from './models/mobile-access-key/delete-mobile-access-key/delete-mobile-access-key.controller';
import { DeleteMobileAccessKeyUseCase } from './models/mobile-access-key/delete-mobile-access-key/delete-mobile-access-key.use-case';
// import { CreatePinCodeController } from './models/pin-code/create-pin-code/create-pin-code.controller';
import { CreatePinCodeUseCase } from './models/pin-code/create-pin-code/create-pin-code.use-case';
// import { DeletePinCodeController } from './models/pin-code/delete-pin-code/delete-pin-code.controller';
import { DeletePinCodeUseCase } from './models/pin-code/delete-pin-code/delete-pin-code.use-case';
// import { CreateAccessKeyController } from './use-cases/create-access-key/create-access-key.controller';
import { CreateAccessKeyUseCase } from './use-cases/create-access-key/create-access-key.use-case';
// import { DeleteAccessKeyController } from './use-cases/delete-access-key/delete-access-key.controller';
import { DeleteAccessKeyUseCase } from './use-cases/delete-access-key/delete-access-key.use-case';
// import { GetAccessKeyController } from './use-cases/get-access-key/get-access-key.controller';
import { GetAccessKeyUseCase } from './use-cases/get-access-key/get-access-key.use-case';
// import { ListAccessKeysController } from './use-cases/list-access-keys/list-access-keys.controller';
import { ListAccessKeysUseCase } from './use-cases/list-access-keys/list-access-keys.use-case';
// import { UpdateAccessKeyController } from './use-cases/update-access-key/update-access-key.controller';
import { UpdateAccessKeyUseCase } from './use-cases/update-access-key/update-access-key.use-case';

@Module({
  imports: [
    RepositoryModule,
    forwardRef(() => AccessCredentialsModule),
    LockSlotsModule,
    OmnilockModule,
    AWSModule,
    ConsoleLoggerModule,
    ExtensionSettingsModule,
    AccessPoliciesModule,
    UsersModule,
  ],
  // controllers: [
  //   CreateAccessKeyController,
  //   GetAccessKeyController,
  //   ListAccessKeysController,
  //   UpdateAccessKeyController,
  //   DeleteAccessKeyController,
  //   CreateMobileAccessKeyController,
  //   DeleteMobileAccessKeyController,
  //   CreateAccessKeycardDataOnCardController,
  //   DeleteAccessKeycardDataOnCardController,
  //   CreateAccessKeycardDataOnLockController,
  //   DeleteAccessKeycardDataOnLockController,
  //   CreatePinCodeController,
  //   DeletePinCodeController,
  // ],
  controllers: [],
  providers: [
    CreateMobileAccessKeyUseCase,
    DeleteMobileAccessKeyUseCase,
    CreateAccessKeycardDataOnCardUseCase,
    DeleteAccessKeycardDataOnCardUseCase,
    CreateAccessKeycardDataOnLockUseCase,
    DeleteAccessKeycardDataOnLockUseCase,
    CreatePinCodeUseCase,
    DeletePinCodeUseCase,
    CreateAccessKeyUseCase,
    GetAccessKeyUseCase,
    ListAccessKeysUseCase,
    UpdateAccessKeyUseCase,
    DeleteAccessKeyUseCase,
  ],
  exports: [
    CreateMobileAccessKeyUseCase,
    DeleteMobileAccessKeyUseCase,
    CreateAccessKeycardDataOnCardUseCase,
    DeleteAccessKeycardDataOnCardUseCase,
    CreateAccessKeycardDataOnLockUseCase,
    DeleteAccessKeycardDataOnLockUseCase,
    CreatePinCodeUseCase,
    DeletePinCodeUseCase,
    CreateAccessKeyUseCase,
    GetAccessKeyUseCase,
    ListAccessKeysUseCase,
    UpdateAccessKeyUseCase,
    DeleteAccessKeyUseCase,
  ],
})
export class AccessKeysModule {}
