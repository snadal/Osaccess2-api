import { Module } from '@nestjs/common';

import { StaffManagementMembersModule } from './members/staff-management-members.module';

@Module({
  imports: [StaffManagementMembersModule],
  exports: [StaffManagementMembersModule],
})
export class StaffManagementModule {}
