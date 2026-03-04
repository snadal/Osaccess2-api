import { Module } from '@nestjs/common';
import { CoreModule } from 'src/modules/core/core.module';

import { StaffManagementCreateKeyController } from './use-cases/staff-management-create-key/staff-management-create-key.controller';
import { StaffManagementCreateKeyUseCase } from './use-cases/staff-management-create-key/staff-management-create-key.use-case';
import { StaffManagementDeleteKeyController } from './use-cases/staff-management-delete-key/staff-management-delete-key.controller';
import { StaffManagementDeleteKeyUseCase } from './use-cases/staff-management-delete-key/staff-management-delete-key.use-case';
import { StaffManagementGetKeyController } from './use-cases/staff-management-get-key/staff-management-get-key.controller';
import { StaffManagementGetKeyUseCase } from './use-cases/staff-management-get-key/staff-management-get-key.use-case';
import { StaffManagementListKeysController } from './use-cases/staff-management-list-keys/staff-management-list-keys.controller';
import { StaffManagementListKeysUseCase } from './use-cases/staff-management-list-keys/staff-management-list-keys.use-case';
import { StaffManagementUpdateKeyController } from './use-cases/staff-management-update-key/staff-management-update-key.controller';
import { StaffManagementUpdateKeyUseCase } from './use-cases/staff-management-update-key/staff-management-update-key.use-case';

@Module({
  imports: [CoreModule],
  controllers: [
    StaffManagementListKeysController,
    StaffManagementGetKeyController,
    StaffManagementCreateKeyController,
    StaffManagementUpdateKeyController,
    StaffManagementDeleteKeyController,
  ],
  providers: [
    StaffManagementListKeysUseCase,
    StaffManagementGetKeyUseCase,
    StaffManagementCreateKeyUseCase,
    StaffManagementUpdateKeyUseCase,
    StaffManagementDeleteKeyUseCase,
  ],
  exports: [
    StaffManagementListKeysUseCase,
    StaffManagementGetKeyUseCase,
    StaffManagementCreateKeyUseCase,
    StaffManagementUpdateKeyUseCase,
    StaffManagementDeleteKeyUseCase,
  ],
})
export class StaffManagementKeysModule {}
