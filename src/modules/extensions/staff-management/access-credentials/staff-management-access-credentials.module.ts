import { Module } from '@nestjs/common';
import { AccessCredentialsModule } from 'src/modules/core/access/access-credentials/access-credentials.module';
import { AccessPoliciesModule } from 'src/modules/core/access/access-policies/access-policies.module';

import { StaffManagementCreateAccessCredentialController } from './use-cases/staff-management-create-access-credential/staff-management-create-access-credential.controller';
import { StaffManagementCreateAccessCredentialUseCase } from './use-cases/staff-management-create-access-credential/staff-management-create-access-credential.use-case';
import { StaffManagementDeleteAccessCredentialController } from './use-cases/staff-management-delete-access-credential/staff-management-delete-access-credential.controller';
import { StaffManagementDeleteAccessCredentialUseCase } from './use-cases/staff-management-delete-access-credential/staff-management-delete-access-credential.use-case';
import { StaffManagementGetAccessCredentialController } from './use-cases/staff-management-get-access-credential/staff-management-get-access-credential.controller';
import { StaffManagementGetAccessCredentialUseCase } from './use-cases/staff-management-get-access-credential/staff-management-get-access-credential.use-case';
import { StaffManagementListAccessCredentialsController } from './use-cases/staff-management-list-access-credentials/staff-management-list-access-credentials.controller';
import { StaffManagementListAccessCredentialsUseCase } from './use-cases/staff-management-list-access-credentials/staff-management-list-access-credentials.use-case';
import { StaffManagementUpdateAccessCredentialController } from './use-cases/staff-management-update-access-credential/staff-management-update-access-credential.controller';
import { StaffManagementUpdateAccessCredentialUseCase } from './use-cases/staff-management-update-access-credential/staff-management-update-access-credential.use-case';

@Module({
  imports: [AccessCredentialsModule, AccessPoliciesModule],
  controllers: [
    StaffManagementListAccessCredentialsController,
    StaffManagementGetAccessCredentialController,
    StaffManagementCreateAccessCredentialController,
    StaffManagementUpdateAccessCredentialController,
    StaffManagementDeleteAccessCredentialController,
  ],
  providers: [
    StaffManagementListAccessCredentialsUseCase,
    StaffManagementGetAccessCredentialUseCase,
    StaffManagementCreateAccessCredentialUseCase,
    StaffManagementUpdateAccessCredentialUseCase,
    StaffManagementDeleteAccessCredentialUseCase,
  ],
  exports: [
    StaffManagementListAccessCredentialsUseCase,
    StaffManagementGetAccessCredentialUseCase,
    StaffManagementCreateAccessCredentialUseCase,
    StaffManagementUpdateAccessCredentialUseCase,
    StaffManagementDeleteAccessCredentialUseCase,
  ],
})
export class StaffManagementAccessCredentialsModule {}
