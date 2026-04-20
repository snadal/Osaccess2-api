import { Module } from '@nestjs/common';
import { AccessCredentialsModule } from 'src/modules/core/access/access-credentials/access-credentials.module';
import { AccessKeysModule } from 'src/modules/core/access/access-keys/access-keys.module';

import { StaffManagementCreateAccessKeyController } from './use-cases/staff-management-create-access-key/staff-management-create-access-key.controller';
import { StaffManagementCreateAccessKeyUseCase } from './use-cases/staff-management-create-access-key/staff-management-create-access-key.use-case';
import { StaffManagementDeleteAccessKeyController } from './use-cases/staff-management-delete-access-key/staff-management-delete-access-key.controller';
import { StaffManagementDeleteAccessKeyUseCase } from './use-cases/staff-management-delete-access-key/staff-management-delete-access-key.use-case';
import { StaffManagementGetAccessKeyController } from './use-cases/staff-management-get-access-key/staff-management-get-access-key.controller';
import { StaffManagementGetAccessKeyUseCase } from './use-cases/staff-management-get-access-key/staff-management-get-access-key.use-case';
import { StaffManagementListAccessKeysController } from './use-cases/staff-management-list-access-keys/staff-management-list-access-keys.controller';
import { StaffManagementListAccessKeysUseCase } from './use-cases/staff-management-list-access-keys/staff-management-list-access-keys.use-case';
import { StaffManagementUpdateAccessKeyController } from './use-cases/staff-management-update-access-key/staff-management-update-access-key.controller';
import { StaffManagementUpdateAccessKeyUseCase } from './use-cases/staff-management-update-access-key/staff-management-update-access-key.use-case';

@Module({
  imports: [AccessKeysModule, AccessCredentialsModule],
  controllers: [
    StaffManagementListAccessKeysController,
    StaffManagementGetAccessKeyController,
    StaffManagementCreateAccessKeyController,
    StaffManagementUpdateAccessKeyController,
    StaffManagementDeleteAccessKeyController,
  ],
  providers: [
    StaffManagementListAccessKeysUseCase,
    StaffManagementGetAccessKeyUseCase,
    StaffManagementCreateAccessKeyUseCase,
    StaffManagementUpdateAccessKeyUseCase,
    StaffManagementDeleteAccessKeyUseCase,
  ],
  exports: [
    StaffManagementListAccessKeysUseCase,
    StaffManagementGetAccessKeyUseCase,
    StaffManagementCreateAccessKeyUseCase,
    StaffManagementUpdateAccessKeyUseCase,
    StaffManagementDeleteAccessKeyUseCase,
  ],
})
export class StaffManagementAccessKeysModule {}
