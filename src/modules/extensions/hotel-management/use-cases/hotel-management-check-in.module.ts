import { Module } from '@nestjs/common';
import { AccessCredentialsModule } from 'src/modules/core/access/access-credentials/access-credentials.module';
import { AccessPoliciesModule } from 'src/modules/core/access/access-policies/access-policies.module';
import { SpacesModule } from 'src/modules/core/infrastructure/spaces/spaces.module';
import { SubSpacesModule } from 'src/modules/core/infrastructure/sub-spaces/sub-spaces.module';
import { UsersModule } from 'src/modules/core/iam/users/users.module';

import { GenerateHotelManagementCheckInController } from './generate-hotel-management-check-in/generate-hotel-management-check-in.controller';
import { GenerateHotelManagementCheckInUseCase } from './generate-hotel-management-check-in/generate-hotel-management-check-in.use-case';

@Module({
  imports: [
    UsersModule,
    AccessPoliciesModule,
    AccessCredentialsModule,
    SpacesModule,
    SubSpacesModule,
  ],
  controllers: [GenerateHotelManagementCheckInController],
  providers: [GenerateHotelManagementCheckInUseCase],
  exports: [GenerateHotelManagementCheckInUseCase],
})
export class HotelManagementCheckInModule {}
