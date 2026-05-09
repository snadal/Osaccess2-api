import { Module } from '@nestjs/common';
import { AccessSchedulersModule } from 'src/modules/core/access/access-schedulers/access-schedulers.module';

import { StaffCreateSchedulerController } from './use-cases/staff-create-scheduler/staff-create-scheduler.controller';
import { StaffDeleteSchedulerController } from './use-cases/staff-delete-scheduler/staff-delete-scheduler.controller';
import { StaffGetSchedulerController } from './use-cases/staff-get-scheduler/staff-get-scheduler.controller';
import { StaffListSchedulersController } from './use-cases/staff-list-schedulers/staff-list-schedulers.controller';
import { StaffListSchedulersUseCase } from './use-cases/staff-list-schedulers/staff-list-schedulers.use-case';
import { StaffUpdateSchedulerController } from './use-cases/staff-update-scheduler/staff-update-scheduler.controller';

@Module({
  imports: [AccessSchedulersModule],
  controllers: [
    StaffListSchedulersController,
    StaffCreateSchedulerController,
    StaffGetSchedulerController,
    StaffUpdateSchedulerController,
    StaffDeleteSchedulerController,
  ],
  providers: [StaffListSchedulersUseCase],
})
export class StaffAccessSchedulersModule {}
