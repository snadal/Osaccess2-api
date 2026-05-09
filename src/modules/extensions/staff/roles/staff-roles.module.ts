import { Module } from '@nestjs/common';
import { RolesModule } from 'src/modules/core/iam/roles/roles.module';
import { ConsoleLoggerModule } from 'src/shared/logging/console-logger/console-logger.module';

import { StaffCreateRoleController } from './use-cases/staff-create-role/staff-create-role.controller';
import { StaffDeleteRoleController } from './use-cases/staff-delete-role/staff-delete-role.controller';
import { StaffGetRoleController } from './use-cases/staff-get-role/staff-get-role.controller';
import { StaffListRolesController } from './use-cases/staff-list-roles/staff-list-roles.controller';
import { StaffListRolesUseCase } from './use-cases/staff-list-roles/staff-list-roles.use-case';
import { StaffUpdateRoleController } from './use-cases/staff-update-role/staff-update-role.controller';

@Module({
  imports: [RolesModule, ConsoleLoggerModule],
  controllers: [
    StaffListRolesController,
    StaffCreateRoleController,
    StaffGetRoleController,
    StaffUpdateRoleController,
    StaffDeleteRoleController,
  ],
  providers: [StaffListRolesUseCase],
})
export class StaffRolesModule {}
