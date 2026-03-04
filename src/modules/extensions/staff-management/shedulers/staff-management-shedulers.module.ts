import { Module } from '@nestjs/common';
import { ShedulersModule } from 'src/modules/core/shedulers/shedulers.module';

import { StaffManagementCreateShedulerController } from './use-cases/staff-management-create-sheduler/staff-management-create-sheduler.controller';
import { StaffManagementDeleteShedulerController } from './use-cases/staff-management-delete-sheduler/staff-management-delete-sheduler.controller';
import { StaffManagementGetShedulerController } from './use-cases/staff-management-get-sheduler/staff-management-get-sheduler.controller';
import { StaffManagementListShedulersController } from './use-cases/staff-management-list-shedulers/staff-management-list-shedulers.controller';
import { StaffManagementUpdateShedulerController } from './use-cases/staff-management-update-sheduler/staff-management-update-sheduler.controller';

@Module({
  imports: [ShedulersModule],
  controllers: [
    StaffManagementListShedulersController,
    StaffManagementCreateShedulerController,
    StaffManagementGetShedulerController,
    StaffManagementUpdateShedulerController,
    StaffManagementDeleteShedulerController,
  ],
})
export class StaffManagementShedulersModule {}
