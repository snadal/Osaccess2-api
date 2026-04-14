import { forwardRef, Module } from '@nestjs/common';
import { AccessKeysModule } from 'src/modules/core/access-keys/access-keys.module';
import { AccessPoliciesModule } from 'src/modules/core/access-policies/access-policies.module';
import { BuildingsModule } from 'src/modules/core/buildings/buildings.module';
import { EmailTemplatesModule } from 'src/modules/core/email-templates/email-templates.module';
import { ExtensionSettingsModule } from 'src/modules/core/extension-settings/extension-settings.module';
import { FloorsModule } from 'src/modules/core/floors/floors.module';
import { LockSlotsModule } from 'src/modules/core/lock-slots/lock-slots.module';
import { SpacesModule } from 'src/modules/core/spaces/spaces.module';
import { SubSpacesModule } from 'src/modules/core/sub-spaces/sub-spaces.module';
import { UsersModule } from 'src/modules/core/users/users.module';
import { CardOSAccessModule } from 'src/modules/integrations/cardosaccess/cardosaccess.module';
import { OmnilockModule } from 'src/modules/integrations/omnilock/omnilock.module';
import { RepositoryModule } from 'src/modules/repository/repository.module';
import { ConsoleLoggerModule } from 'src/shared/logging/console-logger/console-logger.module';

import { CreateIcCardController } from './models/ic-card/create-ic-card/create-ic-card.controller';
import { CreateIcCardUseCase } from './models/ic-card/create-ic-card/create-ic-card.use-case';
import { CreateAccessCredentialController } from './use-cases/create-access-credential/create-access-credential.controller';
import { CreateAccessCredentialUseCase } from './use-cases/create-access-credential/create-access-credential.use-case';
import { DeleteAccessCredentialController } from './use-cases/delete-access-credential/delete-access-credential.controller';
import { DeleteAccessCredentialUseCase } from './use-cases/delete-access-credential/delete-access-credential.use-case';
import { GetAccessCredentialController } from './use-cases/get-access-credential/get-access-credential.controller';
import { GetAccessCredentialUseCase } from './use-cases/get-access-credential/get-access-credential.use-case';
import { ListAccessCredentialsController } from './use-cases/list-access-credentials/list-access-credentials.controller';
import { ListAccessCredentialsUseCase } from './use-cases/list-access-credentials/list-access-credentials.use-case';
import { UpdateAccessCredentialController } from './use-cases/update-access-credential/update-access-credential.controller';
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
    AccessPoliciesModule,
    forwardRef(() => AccessKeysModule),
    CardOSAccessModule,
    ConsoleLoggerModule,
    ExtensionSettingsModule,
    OmnilockModule,
  ],
  controllers: [
    CreateAccessCredentialController,
    GetAccessCredentialController,
    ListAccessCredentialsController,
    UpdateAccessCredentialController,
    DeleteAccessCredentialController,
    CreateIcCardController,
  ],
  providers: [
    CreateAccessCredentialUseCase,
    GetAccessCredentialUseCase,
    ListAccessCredentialsUseCase,
    UpdateAccessCredentialUseCase,
    DeleteAccessCredentialUseCase,
    CreateIcCardUseCase,
  ],
  exports: [
    CreateAccessCredentialUseCase,
    GetAccessCredentialUseCase,
    ListAccessCredentialsUseCase,
    UpdateAccessCredentialUseCase,
    DeleteAccessCredentialUseCase,
    CreateIcCardUseCase,
  ],
})
export class AccessCredentialsModule {}
