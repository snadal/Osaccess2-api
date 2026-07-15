import { Module } from '@nestjs/common';
import { AccessCredentialsModule } from 'src/modules/core/access/access-credentials/access-credentials.module';
import { AccessKeysModule } from 'src/modules/core/access/access-keys/access-keys.module';
import { AccessPoliciesModule } from 'src/modules/core/access/access-policies/access-policies.module';
import { SpacesModule } from 'src/modules/core/facilities/infrastructure/spaces/spaces.module';
import { SubSpacesModule } from 'src/modules/core/facilities/infrastructure/sub-spaces/sub-spaces.module';
import { UsersModule } from 'src/modules/core/iam/users/users.module';
import { SettingsModule } from 'src/modules/core/organization/settings/settings.module';
import { RepositoryModule } from 'src/modules/repository/repository.module';

import { GenerateHotelCheckInController } from './generate-hotel-check-in/generate-hotel-check-in.controller';
import { GenerateHotelCheckInUseCase } from './generate-hotel-check-in/generate-hotel-check-in.use-case';
import { GetHotelCheckInOccupancyController } from './get-hotel-check-in-occupancy/get-hotel-check-in-occupancy.controller';
import { GetHotelCheckInOccupancyUseCase } from './get-hotel-check-in-occupancy/get-hotel-check-in-occupancy.use-case';

@Module({
  imports: [
    RepositoryModule,
    UsersModule,
    AccessPoliciesModule,
    AccessCredentialsModule,
    AccessKeysModule,
    SpacesModule,
    SubSpacesModule,
    SettingsModule,
  ],
  controllers: [
    GenerateHotelCheckInController,
    GetHotelCheckInOccupancyController,
  ],
  providers: [GenerateHotelCheckInUseCase, GetHotelCheckInOccupancyUseCase],
  exports: [GenerateHotelCheckInUseCase, GetHotelCheckInOccupancyUseCase],
})
export class HotelCheckInModule {}
