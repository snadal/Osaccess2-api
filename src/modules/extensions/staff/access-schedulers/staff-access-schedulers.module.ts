import { Module } from '@nestjs/common';
import { AccessSchedulersModule } from 'src/modules/core/access/access-schedulers/access-schedulers.module';

import { StaffCreateAccessSchedulerController } from './use-cases/staff-create-access-scheduler/staff-create-access-scheduler.controller';
import { StaffDeleteAccessSchedulerController } from './use-cases/staff-delete-access-scheduler/staff-delete-access-scheduler.controller';
import { StaffGetAccessSchedulerController } from './use-cases/staff-get-access-scheduler/staff-get-access-scheduler.controller';
import { StaffListAccessSchedulersController } from './use-cases/staff-list-access-schedulers/staff-list-access-schedulers.controller';
import { StaffListAccessSchedulersUseCase } from './use-cases/staff-list-access-schedulers/staff-list-access-schedulers.use-case';
import { StaffUpdateAccessSchedulerController } from './use-cases/staff-update-access-scheduler/staff-update-access-scheduler.controller';

@Module({
  imports: [AccessSchedulersModule],
  controllers: [
    StaffListAccessSchedulersController,
    StaffCreateAccessSchedulerController,
    StaffGetAccessSchedulerController,
    StaffUpdateAccessSchedulerController,
    StaffDeleteAccessSchedulerController,
  ],
  providers: [StaffListAccessSchedulersUseCase],
})
export class StaffAccessSchedulersModule {}
