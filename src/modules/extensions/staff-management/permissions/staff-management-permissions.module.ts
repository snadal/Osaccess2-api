import { Module } from '@nestjs/common';
import { CoreModule } from 'src/modules/core/core.module';

import { StaffManagementCreatePermissionController } from './use-cases/staff-management-create-permission/staff-management-create-permission.controller';
import { StaffManagementCreatePermissionUseCase } from './use-cases/staff-management-create-permission/staff-management-create-permission.use-case';
import { StaffManagementDeletePermissionController } from './use-cases/staff-management-delete-permission/staff-management-delete-permission.controller';
import { StaffManagementDeletePermissionUseCase } from './use-cases/staff-management-delete-permission/staff-management-delete-permission.use-case';
import { StaffManagementGetPermissionController } from './use-cases/staff-management-get-permission/staff-management-get-permission.controller';
import { StaffManagementGetPermissionUseCase } from './use-cases/staff-management-get-permission/staff-management-get-permission.use-case';
import { StaffManagementListPermissionsController } from './use-cases/staff-management-list-permissions/staff-management-list-permissions.controller';
import { StaffManagementListPermissionsUseCase } from './use-cases/staff-management-list-permissions/staff-management-list-permissions.use-case';
import { StaffManagementUpdatePermissionController } from './use-cases/staff-management-update-permission/staff-management-update-permission.controller';
import { StaffManagementUpdatePermissionUseCase } from './use-cases/staff-management-update-permission/staff-management-update-permission.use-case';

@Module({
  imports: [CoreModule],
  controllers: [
    StaffManagementCreatePermissionController,
    StaffManagementListPermissionsController,
    StaffManagementGetPermissionController,
    StaffManagementUpdatePermissionController,
    StaffManagementDeletePermissionController,
  ],
  providers: [
    StaffManagementCreatePermissionUseCase,
    StaffManagementListPermissionsUseCase,
    StaffManagementGetPermissionUseCase,
    StaffManagementUpdatePermissionUseCase,
    StaffManagementDeletePermissionUseCase,
  ],
  exports: [
    StaffManagementCreatePermissionUseCase,
    StaffManagementListPermissionsUseCase,
    StaffManagementGetPermissionUseCase,
    StaffManagementUpdatePermissionUseCase,
    StaffManagementDeletePermissionUseCase,
  ],
})
export class StaffManagementPermissionsModule {}
