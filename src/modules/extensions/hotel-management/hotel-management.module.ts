import { Module } from '@nestjs/common';

import { HotelManagementAccessCredentialsModule } from './access-credentials/hotel-management-access-credentials.module';
import { HotelManagementAccessKeysModule } from './access-keys/hotel-management-access-keys.module';
import { HotelManagementAccessPoliciesModule } from './access-policies/hotel-management-access-policies.module';
import { HotelManagementCheckInModule } from './use-cases/hotel-management-check-in.module';
import { HotelManagementUsersModule } from './users/hotel-management-users.module';

@Module({
  imports: [
    HotelManagementUsersModule,
    HotelManagementAccessPoliciesModule,
    HotelManagementAccessCredentialsModule,
    HotelManagementAccessKeysModule,
    HotelManagementCheckInModule,
  ],
  exports: [
    HotelManagementUsersModule,
    HotelManagementAccessPoliciesModule,
    HotelManagementAccessCredentialsModule,
    HotelManagementAccessKeysModule,
    HotelManagementCheckInModule,
  ],
})
export class HotelManagementModule {}
