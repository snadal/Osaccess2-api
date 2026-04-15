import { Module } from '@nestjs/common';
import { RolesModule } from 'src/modules/core/iam/roles/roles.module';
import { ConsoleLoggerModule } from 'src/shared/logging/console-logger/console-logger.module';

import { StaffManagementCreateRoleController } from './use-cases/staff-management-create-role/staff-management-create-role.controller';
import { StaffManagementDeleteRoleController } from './use-cases/staff-management-delete-role/staff-management-delete-role.controller';
import { StaffManagementGetRoleController } from './use-cases/staff-management-get-role/staff-management-get-role.controller';
import { StaffManagementListRolesController } from './use-cases/staff-management-list-roles/staff-management-list-roles.controller';
import { StaffManagementListRolesUseCase } from './use-cases/staff-management-list-roles/staff-management-list-roles.use-case';
import { StaffManagementUpdateRoleController } from './use-cases/staff-management-update-role/staff-management-update-role.controller';

@Module({
  imports: [RolesModule, ConsoleLoggerModule],
  controllers: [
    StaffManagementListRolesController,
    StaffManagementCreateRoleController,
    StaffManagementGetRoleController,
    StaffManagementUpdateRoleController,
    StaffManagementDeleteRoleController,
  ],
  providers: [StaffManagementListRolesUseCase],
})
export class StaffManagementRolesModule {}
