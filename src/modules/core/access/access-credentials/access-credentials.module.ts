import { forwardRef, Module } from '@nestjs/common';
import { AccessKeysModule } from 'src/modules/core/access/access-keys/access-keys.module';
import { AccessPoliciesModule } from 'src/modules/core/access/access-policies/access-policies.module';
import { LocksModule } from 'src/modules/core/facilities/devices/locks/locks.module';
import { BuildingsModule } from 'src/modules/core/facilities/infrastructure/buildings/buildings.module';
import { FloorsModule } from 'src/modules/core/facilities/infrastructure/floors/floors.module';
import { LockSlotsModule } from 'src/modules/core/facilities/infrastructure/lock-slots/lock-slots.module';
import { SpacesModule } from 'src/modules/core/facilities/infrastructure/spaces/spaces.module';
import { SubSpacesModule } from 'src/modules/core/facilities/infrastructure/sub-spaces/sub-spaces.module';
import { UsersModule } from 'src/modules/core/iam/users/users.module';
import { EmailTemplatesModule } from 'src/modules/core/notifications/email-templates/email-templates.module';
import { SettingsModule } from 'src/modules/core/organization/settings/settings.module';
import { TenantModule } from 'src/modules/core/organization/tenant/tenant.module';
import { CardOSAccessModule } from 'src/modules/integrations/cardosaccess/cardosaccess.module';
import { OmnilockModule } from 'src/modules/integrations/omnilock/omnilock.module';
import { RepositoryModule } from 'src/modules/repository/repository.module';
import { ConsoleLoggerModule } from 'src/shared/logging/console-logger/console-logger.module';

// import { CreateAccessCredentialController } from './use-cases/create-access-credential/create-access-credential.controller';
import { CreateAccessCredentialUseCase } from './use-cases/create-access-credential/create-access-credential.use-case';
// import { DeleteAccessCredentialController } from './use-cases/delete-access-credential/delete-access-credential.controller';
import { DeleteAccessCredentialUseCase } from './use-cases/delete-access-credential/delete-access-credential.use-case';
// import { GetAccessCredentialController } from './use-cases/get-access-credential/get-access-credential.controller';
import { GetAccessCredentialUseCase } from './use-cases/get-access-credential/get-access-credential.use-case';
// import { ListAccessCredentialsController } from './use-cases/list-access-credentials/list-access-credentials.controller';
import { ListAccessCredentialsUseCase } from './use-cases/list-access-credentials/list-access-credentials.use-case';
import { CreateMigrationAccessCredentialController } from './use-cases/migration-access-credential/create-migration-access-credential.controller';
import { CreateMigrationAccessCredentialUseCase } from './use-cases/migration-access-credential/create-migration-access-credential.use-case';
// import { UpdateAccessCredentialController } from './use-cases/update-access-credential/update-access-credential.controller';
import { SendAccessCredentialPinEmailUseCase } from './use-cases/send-access-credential-pin-email/send-access-credential-pin-email.use-case';
import { UpdateAccessCredentialUseCase } from './use-cases/update-access-credential/update-access-credential.use-case';

@Module({
  imports: [
    RepositoryModule,
    EmailTemplatesModule,
    UsersModule,
    FloorsModule,
    BuildingsModule,
    SpacesModule,
    SubSpacesModule,
    LockSlotsModule,
    forwardRef(() => LocksModule),
    AccessPoliciesModule,
    forwardRef(() => AccessKeysModule),
    CardOSAccessModule,
    ConsoleLoggerModule,
    SettingsModule,
    TenantModule,
    OmnilockModule,
  ],
  // controllers: [
  //   CreateAccessCredentialController,
  //   GetAccessCredentialController,
  //   ListAccessCredentialsController,
  //   UpdateAccessCredentialController,
  //   DeleteAccessCredentialController,
  //   CreateIcCardController,
  // ],
  controllers: [CreateMigrationAccessCredentialController],
  providers: [
    CreateAccessCredentialUseCase,
    CreateMigrationAccessCredentialUseCase,
    GetAccessCredentialUseCase,
    ListAccessCredentialsUseCase,
    UpdateAccessCredentialUseCase,
    DeleteAccessCredentialUseCase,
    SendAccessCredentialPinEmailUseCase,
  ],
  exports: [
    CreateAccessCredentialUseCase,
    CreateMigrationAccessCredentialUseCase,
    GetAccessCredentialUseCase,
    ListAccessCredentialsUseCase,
    UpdateAccessCredentialUseCase,
    DeleteAccessCredentialUseCase,
    SendAccessCredentialPinEmailUseCase,
  ],
})
export class AccessCredentialsModule {}
