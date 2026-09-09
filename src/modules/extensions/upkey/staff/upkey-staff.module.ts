import { Module } from '@nestjs/common';

import { UpkeyStaffUsersModule } from './users/upkey-staff-users.module';

@Module({
  imports: [UpkeyStaffUsersModule],
  exports: [UpkeyStaffUsersModule],
})
export class UpkeyStaffModule {}
