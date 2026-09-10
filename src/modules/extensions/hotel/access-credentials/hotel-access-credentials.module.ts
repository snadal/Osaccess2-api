import { Module } from '@nestjs/common';
import { AccessCredentialsModule } from 'src/modules/core/access/access-credentials/access-credentials.module';
import { AccessKeysModule } from 'src/modules/core/access/access-keys/access-keys.module';
import { AccessPoliciesModule } from 'src/modules/core/access/access-policies/access-policies.module';
import { LockSlotsModule } from 'src/modules/core/facilities/infrastructure/lock-slots/lock-slots.module';
import { SettingsModule } from 'src/modules/core/organization/settings/settings.module';
import { TenantModule } from 'src/modules/core/organization/tenant/tenant.module';
import { HotelKeycardOfflinePrepareService } from 'src/modules/extensions/hotel/use-cases/hotel-keycard-offline-prepare.service';
import { CardOSAccessModule } from 'src/modules/integrations/cardosaccess/cardosaccess.module';
import { ConsoleLoggerModule } from 'src/shared/logging/console-logger/console-logger.module';

import { HotelCreateAccessCredentialController } from './use-cases/hotel-create-access-credential/hotel-create-access-credential.controller';
import { HotelCreateAccessCredentialUseCase } from './use-cases/hotel-create-access-credential/hotel-create-access-credential.use-case';
import { HotelCreateMigrationAccessCredentialController } from './use-cases/hotel-create-migration-access-credential/hotel-create-migration-access-credential.controller';
import { HotelCreateMigrationAccessCredentialUseCase } from './use-cases/hotel-create-migration-access-credential/hotel-create-migration-access-credential.use-case';
import { HotelDeleteAccessCredentialController } from './use-cases/hotel-delete-access-credential/hotel-delete-access-credential.controller';
import { HotelDeleteAccessCredentialUseCase } from './use-cases/hotel-delete-access-credential/hotel-delete-access-credential.use-case';
import { HotelGetAccessCredentialController } from './use-cases/hotel-get-access-credential/hotel-get-access-credential.controller';
import { HotelGetAccessCredentialUseCase } from './use-cases/hotel-get-access-credential/hotel-get-access-credential.use-case';
import { HotelListAccessCredentialsController } from './use-cases/hotel-list-access-credentials/hotel-list-access-credentials.controller';
import { HotelListAccessCredentialsUseCase } from './use-cases/hotel-list-access-credentials/hotel-list-access-credentials.use-case';
import { HotelUpdateAccessCredentialController } from './use-cases/hotel-update-access-credential/hotel-update-access-credential.controller';
import { HotelUpdateAccessCredentialUseCase } from './use-cases/hotel-update-access-credential/hotel-update-access-credential.use-case';
import { PrepareHotelAccessCredentialController } from './use-cases/prepare-hotel-access-credential/prepare-hotel-access-credential.controller';
import { PrepareHotelAccessCredentialUseCase } from './use-cases/prepare-hotel-access-credential/prepare-hotel-access-credential.use-case';

@Module({
  imports: [
    AccessCredentialsModule,
    AccessPoliciesModule,
    AccessKeysModule,
    SettingsModule,
    LockSlotsModule,
    CardOSAccessModule,
    TenantModule,
    ConsoleLoggerModule,
  ],
  controllers: [
    HotelListAccessCredentialsController,
    HotelGetAccessCredentialController,
    HotelCreateAccessCredentialController,
    PrepareHotelAccessCredentialController,
    HotelCreateMigrationAccessCredentialController,
    HotelUpdateAccessCredentialController,
    HotelDeleteAccessCredentialController,
  ],
  providers: [
    HotelListAccessCredentialsUseCase,
    HotelGetAccessCredentialUseCase,
    HotelCreateAccessCredentialUseCase,
    PrepareHotelAccessCredentialUseCase,
    HotelKeycardOfflinePrepareService,
    HotelCreateMigrationAccessCredentialUseCase,
    HotelUpdateAccessCredentialUseCase,
    HotelDeleteAccessCredentialUseCase,
  ],
  exports: [
    HotelListAccessCredentialsUseCase,
    HotelGetAccessCredentialUseCase,
    HotelCreateAccessCredentialUseCase,
    PrepareHotelAccessCredentialUseCase,
    HotelCreateMigrationAccessCredentialUseCase,
    HotelUpdateAccessCredentialUseCase,
    HotelDeleteAccessCredentialUseCase,
  ],
})
export class HotelAccessCredentialsModule {}
