import { Module } from '@nestjs/common';
import { AccessCredentialsModule } from 'src/modules/core/access/access-credentials/access-credentials.module';
import { AccessPoliciesModule } from 'src/modules/core/access/access-policies/access-policies.module';
import { SpacesModule } from 'src/modules/core/facilities/infrastructure/spaces/spaces.module';
import { SubSpacesModule } from 'src/modules/core/facilities/infrastructure/sub-spaces/sub-spaces.module';
import { UsersModule } from 'src/modules/core/iam/users/users.module';

import { GenerateHotelCheckInController } from './generate-hotel-check-in/generate-hotel-check-in.controller';
import { GenerateHotelCheckInUseCase } from './generate-hotel-check-in/generate-hotel-check-in.use-case';

@Module({
  imports: [
    UsersModule,
    AccessPoliciesModule,
    AccessCredentialsModule,
    SpacesModule,
    SubSpacesModule,
  ],
  controllers: [GenerateHotelCheckInController],
  providers: [GenerateHotelCheckInUseCase],
  exports: [GenerateHotelCheckInUseCase],
})
export class HotelCheckInModule {}
