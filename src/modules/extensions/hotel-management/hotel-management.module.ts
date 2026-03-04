import { Module } from '@nestjs/common';

import { HotelManagementKeysModule } from './keys/hotel-management-keys.module';
import { HotelManagementMethodsModule } from './methods/hotel-management-methods.module';
import { HotelManagementPermissionsModule } from './permissions/hotel-management-permissions.module';
import { HotelManagementCheckInModule } from './use-cases/hotel-management-check-in.module';
import { HotelManagementUsersModule } from './users/hotel-management-users.module';

@Module({
  imports: [
    HotelManagementUsersModule,
    HotelManagementPermissionsModule,
    HotelManagementMethodsModule,
    HotelManagementKeysModule,
    HotelManagementCheckInModule,
  ],
  exports: [
    HotelManagementUsersModule,
    HotelManagementPermissionsModule,
    HotelManagementMethodsModule,
    HotelManagementKeysModule,
    HotelManagementCheckInModule,
  ],
})
export class HotelManagementModule {}
