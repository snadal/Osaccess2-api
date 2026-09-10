import { Module } from '@nestjs/common';
import { AccessCredentialsModule } from 'src/modules/core/access/access-credentials/access-credentials.module';
import { AccessKeysModule } from 'src/modules/core/access/access-keys/access-keys.module';
import { AccessPoliciesModule } from 'src/modules/core/access/access-policies/access-policies.module';
import { LockSlotsModule } from 'src/modules/core/facilities/infrastructure/lock-slots/lock-slots.module';
import { SpacesModule } from 'src/modules/core/facilities/infrastructure/spaces/spaces.module';
import { SubSpacesModule } from 'src/modules/core/facilities/infrastructure/sub-spaces/sub-spaces.module';
import { UsersModule } from 'src/modules/core/iam/users/users.module';
import { SettingsModule } from 'src/modules/core/organization/settings/settings.module';
import { TenantModule } from 'src/modules/core/organization/tenant/tenant.module';
import { CardOSAccessModule } from 'src/modules/integrations/cardosaccess/cardosaccess.module';
import { RepositoryModule } from 'src/modules/repository/repository.module';
import { ConsoleLoggerModule } from 'src/shared/logging/console-logger/console-logger.module';

import { CommitHotelCheckInController } from './commit-hotel-check-in/commit-hotel-check-in.controller';
import { CommitHotelCheckInUseCase } from './commit-hotel-check-in/commit-hotel-check-in.use-case';
import { GenerateHotelCheckInController } from './generate-hotel-check-in/generate-hotel-check-in.controller';
import { GenerateHotelCheckInUseCase } from './generate-hotel-check-in/generate-hotel-check-in.use-case';
import { GetHotelCheckInOccupancyController } from './get-hotel-check-in-occupancy/get-hotel-check-in-occupancy.controller';
import { GetHotelCheckInOccupancyUseCase } from './get-hotel-check-in-occupancy/get-hotel-check-in-occupancy.use-case';
import { HotelKeycardOfflinePrepareService } from './hotel-keycard-offline-prepare.service';
import { PrepareHotelCheckInController } from './prepare-hotel-check-in/prepare-hotel-check-in.controller';
import { PrepareHotelCheckInUseCase } from './prepare-hotel-check-in/prepare-hotel-check-in.use-case';

@Module({
  imports: [
    RepositoryModule,
    UsersModule,
    AccessPoliciesModule,
    AccessCredentialsModule,
    AccessKeysModule,
    SpacesModule,
    SubSpacesModule,
    LockSlotsModule,
    CardOSAccessModule,
    TenantModule,
    SettingsModule,
    ConsoleLoggerModule,
  ],
  controllers: [
    GenerateHotelCheckInController,
    PrepareHotelCheckInController,
    CommitHotelCheckInController,
    GetHotelCheckInOccupancyController,
  ],
  providers: [
    GenerateHotelCheckInUseCase,
    HotelKeycardOfflinePrepareService,
    PrepareHotelCheckInUseCase,
    CommitHotelCheckInUseCase,
    GetHotelCheckInOccupancyUseCase,
  ],
  exports: [
    GenerateHotelCheckInUseCase,
    HotelKeycardOfflinePrepareService,
    PrepareHotelCheckInUseCase,
    CommitHotelCheckInUseCase,
    GetHotelCheckInOccupancyUseCase,
  ],
})
export class HotelCheckInModule {}
