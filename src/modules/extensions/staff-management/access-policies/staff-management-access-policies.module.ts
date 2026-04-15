import { Module } from '@nestjs/common';
import { AccessPoliciesModule } from 'src/modules/core/access/access-policies/access-policies.module';

import { StaffManagementCreateAccessPolicyController } from './use-cases/staff-management-create-access-policy/staff-management-create-access-policy.controller';
import { StaffManagementCreateAccessPolicyUseCase } from './use-cases/staff-management-create-access-policy/staff-management-create-access-policy.use-case';
import { StaffManagementDeleteAccessPolicyController } from './use-cases/staff-management-delete-access-policy/staff-management-delete-access-policy.controller';
import { StaffManagementDeleteAccessPolicyUseCase } from './use-cases/staff-management-delete-access-policy/staff-management-delete-access-policy.use-case';
import { StaffManagementGetAccessPolicyController } from './use-cases/staff-management-get-access-policy/staff-management-get-access-policy.controller';
import { StaffManagementGetAccessPolicyUseCase } from './use-cases/staff-management-get-access-policy/staff-management-get-access-policy.use-case';
import { StaffManagementListAccessPoliciesController } from './use-cases/staff-management-list-access-policies/staff-management-list-access-policies.controller';
import { StaffManagementListAccessPoliciesUseCase } from './use-cases/staff-management-list-access-policies/staff-management-list-access-policies.use-case';
import { StaffManagementUpdateAccessPolicyController } from './use-cases/staff-management-update-access-policy/staff-management-update-access-policy.controller';
import { StaffManagementUpdateAccessPolicyUseCase } from './use-cases/staff-management-update-access-policy/staff-management-update-access-policy.use-case';

@Module({
  imports: [AccessPoliciesModule],
  controllers: [
    StaffManagementCreateAccessPolicyController,
    StaffManagementListAccessPoliciesController,
    StaffManagementGetAccessPolicyController,
    StaffManagementUpdateAccessPolicyController,
    StaffManagementDeleteAccessPolicyController,
  ],
  providers: [
    StaffManagementCreateAccessPolicyUseCase,
    StaffManagementListAccessPoliciesUseCase,
    StaffManagementGetAccessPolicyUseCase,
    StaffManagementUpdateAccessPolicyUseCase,
    StaffManagementDeleteAccessPolicyUseCase,
  ],
  exports: [
    StaffManagementCreateAccessPolicyUseCase,
    StaffManagementListAccessPoliciesUseCase,
    StaffManagementGetAccessPolicyUseCase,
    StaffManagementUpdateAccessPolicyUseCase,
    StaffManagementDeleteAccessPolicyUseCase,
  ],
})
export class StaffManagementAccessPoliciesModule {}
