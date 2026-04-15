import { Module } from '@nestjs/common';
import { AccessSchedulersModule } from 'src/modules/core/access/access-schedulers/access-schedulers.module';

import { StaffManagementCreateSchedulerController } from './use-cases/staff-management-create-scheduler/staff-management-create-scheduler.controller';
import { StaffManagementDeleteSchedulerController } from './use-cases/staff-management-delete-scheduler/staff-management-delete-scheduler.controller';
import { StaffManagementGetSchedulerController } from './use-cases/staff-management-get-scheduler/staff-management-get-scheduler.controller';
import { StaffManagementListSchedulersController } from './use-cases/staff-management-list-schedulers/staff-management-list-schedulers.controller';
import { StaffManagementListSchedulersUseCase } from './use-cases/staff-management-list-schedulers/staff-management-list-schedulers.use-case';
import { StaffManagementUpdateSchedulerController } from './use-cases/staff-management-update-scheduler/staff-management-update-scheduler.controller';

@Module({
  imports: [AccessSchedulersModule],
  controllers: [
    StaffManagementListSchedulersController,
    StaffManagementCreateSchedulerController,
    StaffManagementGetSchedulerController,
    StaffManagementUpdateSchedulerController,
    StaffManagementDeleteSchedulerController,
  ],
  providers: [StaffManagementListSchedulersUseCase],
})
export class StaffManagementAccessSchedulersModule {}
