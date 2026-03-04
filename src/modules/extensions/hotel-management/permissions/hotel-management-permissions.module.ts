import { Module } from '@nestjs/common';
import { CoreModule } from 'src/modules/core/core.module';

import { HotelManagementCreatePermissionController } from './use-cases/hotel-management-create-permission/hotel-management-create-permission.controller';
import { HotelManagementCreatePermissionUseCase } from './use-cases/hotel-management-create-permission/hotel-management-create-permission.use-case';
import { HotelManagementDeletePermissionController } from './use-cases/hotel-management-delete-permission/hotel-management-delete-permission.controller';
import { HotelManagementDeletePermissionUseCase } from './use-cases/hotel-management-delete-permission/hotel-management-delete-permission.use-case';
import { HotelManagementGetPermissionController } from './use-cases/hotel-management-get-permission/hotel-management-get-permission.controller';
import { HotelManagementGetPermissionUseCase } from './use-cases/hotel-management-get-permission/hotel-management-get-permission.use-case';
import { HotelManagementListPermissionsController } from './use-cases/hotel-management-list-permissions/hotel-management-list-permissions.controller';
import { HotelManagementListPermissionsUseCase } from './use-cases/hotel-management-list-permissions/hotel-management-list-permissions.use-case';
import { HotelManagementUpdatePermissionController } from './use-cases/hotel-management-update-permission/hotel-management-update-permission.controller';
import { HotelManagementUpdatePermissionUseCase } from './use-cases/hotel-management-update-permission/hotel-management-update-permission.use-case';

@Module({
  imports: [CoreModule],
  controllers: [
    HotelManagementCreatePermissionController,
    HotelManagementListPermissionsController,
    HotelManagementGetPermissionController,
    HotelManagementUpdatePermissionController,
    HotelManagementDeletePermissionController,
  ],
  providers: [
    HotelManagementCreatePermissionUseCase,
    HotelManagementListPermissionsUseCase,
    HotelManagementGetPermissionUseCase,
    HotelManagementUpdatePermissionUseCase,
    HotelManagementDeletePermissionUseCase,
  ],
  exports: [
    HotelManagementCreatePermissionUseCase,
    HotelManagementListPermissionsUseCase,
    HotelManagementGetPermissionUseCase,
    HotelManagementUpdatePermissionUseCase,
    HotelManagementDeletePermissionUseCase,
  ],
})
export class HotelManagementPermissionsModule {}
