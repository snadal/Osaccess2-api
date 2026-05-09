import { Module } from '@nestjs/common';
import { AccessPoliciesModule } from 'src/modules/core/access/access-policies/access-policies.module';

import { StaffCreateAccessPolicyController } from './use-cases/staff-create-access-policy/staff-create-access-policy.controller';
import { StaffCreateAccessPolicyUseCase } from './use-cases/staff-create-access-policy/staff-create-access-policy.use-case';
import { StaffDeleteAccessPolicyController } from './use-cases/staff-delete-access-policy/staff-delete-access-policy.controller';
import { StaffDeleteAccessPolicyUseCase } from './use-cases/staff-delete-access-policy/staff-delete-access-policy.use-case';
import { StaffGetAccessPolicyController } from './use-cases/staff-get-access-policy/staff-get-access-policy.controller';
import { StaffGetAccessPolicyUseCase } from './use-cases/staff-get-access-policy/staff-get-access-policy.use-case';
import { StaffListAccessPoliciesController } from './use-cases/staff-list-access-policies/staff-list-access-policies.controller';
import { StaffListAccessPoliciesUseCase } from './use-cases/staff-list-access-policies/staff-list-access-policies.use-case';
import { StaffUpdateAccessPolicyController } from './use-cases/staff-update-access-policy/staff-update-access-policy.controller';
import { StaffUpdateAccessPolicyUseCase } from './use-cases/staff-update-access-policy/staff-update-access-policy.use-case';

@Module({
  imports: [AccessPoliciesModule],
  controllers: [
    StaffCreateAccessPolicyController,
    StaffListAccessPoliciesController,
    StaffGetAccessPolicyController,
    StaffUpdateAccessPolicyController,
    StaffDeleteAccessPolicyController,
  ],
  providers: [
    StaffCreateAccessPolicyUseCase,
    StaffListAccessPoliciesUseCase,
    StaffGetAccessPolicyUseCase,
    StaffUpdateAccessPolicyUseCase,
    StaffDeleteAccessPolicyUseCase,
  ],
  exports: [
    StaffCreateAccessPolicyUseCase,
    StaffListAccessPoliciesUseCase,
    StaffGetAccessPolicyUseCase,
    StaffUpdateAccessPolicyUseCase,
    StaffDeleteAccessPolicyUseCase,
  ],
})
export class StaffAccessPoliciesModule {}
