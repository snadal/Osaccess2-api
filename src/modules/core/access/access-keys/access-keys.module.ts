import { forwardRef, Module } from '@nestjs/common';
import { AccessCredentialsModule } from 'src/modules/core/access/access-credentials/access-credentials.module';
import { AccessPoliciesModule } from 'src/modules/core/access/access-policies/access-policies.module';
import { LockSlotsModule } from 'src/modules/core/facilities/infrastructure/lock-slots/lock-slots.module';
import { UsersModule } from 'src/modules/core/iam/users/users.module';
import { SettingsModule } from 'src/modules/core/organization/settings/settings.module';
import { TenantModule } from 'src/modules/core/organization/tenant/tenant.module';
import { AWSModule } from 'src/modules/integrations/aws/aws.module';
import { CardOSAccessModule } from 'src/modules/integrations/cardosaccess/cardosaccess.module';
import { OmnilockModule } from 'src/modules/integrations/omnilock/omnilock.module';
import { RepositoryModule } from 'src/modules/repository/repository.module';
import { ConsoleLoggerModule } from 'src/shared/logging/console-logger/console-logger.module';

// import { CreateKeycardOfflineController } from './models/keycard-offline/create-keycard-offline/create-keycard-offline.controller';
import { CreateKeycardOfflineUseCase } from './models/keycard-offline/create-keycard-offline/create-keycard-offline.use-case';
// import { DeleteKeycardOfflineController } from './models/keycard-offline/delete-keycard-offline/delete-keycard-offline.controller';
import { DeleteKeycardOfflineUseCase } from './models/keycard-offline/delete-keycard-offline/delete-keycard-offline.use-case';
// import { CreateKeycardOnlineController } from './models/keycard-online/create-keycard-online/create-keycard-online.controller';
import { CreateKeycardOnlineUseCase } from './models/keycard-online/create-keycard-online/create-keycard-online.use-case';
// import { DeleteKeycardOnlineController } from './models/keycard-online/delete-keycard-online/delete-keycard-online.controller';
import { DeleteKeycardOnlineUseCase } from './models/keycard-online/delete-keycard-online/delete-keycard-online.use-case';
// import { CreateMobileKeyController } from './models/mobile-key/create-mobile-key/create-mobile-key.controller';
import { CreateMobileKeyUseCase } from './models/mobile-key/create-mobile-key/create-mobile-key.use-case';
// import { DeleteMobileKeyController } from './models/mobile-key/delete-mobile-key/delete-mobile-key.controller';
import { DeleteMobileKeyUseCase } from './models/mobile-key/delete-mobile-key/delete-mobile-key.use-case';
// import { CreatePinCodeOnlineController } from './models/pin-code-online/create-pin-code-online/create-pin-code-online.controller';
import { CreatePinCodeOfflineUseCase } from './models/pin-code-offline/create-pin-code-offline/create-pin-code-offline.use-case';
// import { DeletePinCodeOfflineController } from './models/pin-code-offline/delete-pin-code-offline/delete-pin-code-offline.controller';
import { DeletePinCodeOfflineUseCase } from './models/pin-code-offline/delete-pin-code-offline/delete-pin-code-offline.use-case';
import { CreatePinCodeOnlineUseCase } from './models/pin-code-online/create-pin-code-online/create-pin-code-online.use-case';
// import { DeletePinCodeOnlineController } from './models/pin-code-online/delete-pin-code-online/delete-pin-code-online.controller';
import { DeletePinCodeOnlineUseCase } from './models/pin-code-online/delete-pin-code-online/delete-pin-code-online.use-case';
// import { CreateAccessKeyController } from './use-cases/create-access-key/create-access-key.controller';
import { AccessKeyPinOnlinePostUpdateService } from './shared/access-key-pin-online-post-update.service';
import { LookupAccessKeyByCardUidService } from './shared/lookup-access-key-by-card-uid.service';
import { ReconcilePinOnlineCredentialTypeService } from './shared/reconcile-pin-online-credential-type.service';
import { ResolveKeycardOfflineBlackListUidsService } from './shared/resolve-keycard-offline-blacklist-uids.service';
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
    CardOSAccessModule,
    OmnilockModule,
    AWSModule,
    ConsoleLoggerModule,
    SettingsModule,
    TenantModule,
    AccessPoliciesModule,
    UsersModule,
  ],
  // controllers: [
  //   CreateAccessKeyController,
  //   GetAccessKeyController,
  //   ListAccessKeysController,
  //   UpdateAccessKeyController,
  //   DeleteAccessKeyController,
  //   CreateMobileKeyController,
  //   DeleteMobileKeyController,
  //   CreateKeycardOfflineController,
  //   DeleteKeycardOfflineController,
  //   CreateKeycardOnlineController,
  //   DeleteKeycardOnlineController,
  //   CreatePinCodeOnlineController,
  //   DeletePinCodeOnlineController,
  // ],
  controllers: [],
  providers: [
    CreateMobileKeyUseCase,
    DeleteMobileKeyUseCase,
    CreateKeycardOfflineUseCase,
    DeleteKeycardOfflineUseCase,
    CreateKeycardOnlineUseCase,
    DeleteKeycardOnlineUseCase,
    CreatePinCodeOnlineUseCase,
    CreatePinCodeOfflineUseCase,
    DeletePinCodeOfflineUseCase,
    DeletePinCodeOnlineUseCase,
    CreateAccessKeyUseCase,
    GetAccessKeyUseCase,
    ListAccessKeysUseCase,
    UpdateAccessKeyUseCase,
    DeleteAccessKeyUseCase,
    AccessKeyPinOnlinePostUpdateService,
    ReconcilePinOnlineCredentialTypeService,
    LookupAccessKeyByCardUidService,
    ResolveKeycardOfflineBlackListUidsService,
  ],
  exports: [
    CreateMobileKeyUseCase,
    DeleteMobileKeyUseCase,
    CreateKeycardOfflineUseCase,
    DeleteKeycardOfflineUseCase,
    CreateKeycardOnlineUseCase,
    DeleteKeycardOnlineUseCase,
    CreatePinCodeOnlineUseCase,
    CreatePinCodeOfflineUseCase,
    DeletePinCodeOfflineUseCase,
    DeletePinCodeOnlineUseCase,
    CreateAccessKeyUseCase,
    GetAccessKeyUseCase,
    ListAccessKeysUseCase,
    UpdateAccessKeyUseCase,
    DeleteAccessKeyUseCase,
    ReconcilePinOnlineCredentialTypeService,
    LookupAccessKeyByCardUidService,
    ResolveKeycardOfflineBlackListUidsService,
  ],
})
export class AccessKeysModule {}
