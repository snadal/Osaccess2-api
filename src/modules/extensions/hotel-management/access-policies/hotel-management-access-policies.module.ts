import { Module } from '@nestjs/common';
import { AccessPoliciesModule } from 'src/modules/core/access/access-policies/access-policies.module';

import { HotelManagementCreateAccessPolicyController } from './use-cases/hotel-management-create-access-policy/hotel-management-create-access-policy.controller';
import { HotelManagementCreateAccessPolicyUseCase } from './use-cases/hotel-management-create-access-policy/hotel-management-create-access-policy.use-case';
import { HotelManagementDeleteAccessPolicyController } from './use-cases/hotel-management-delete-access-policy/hotel-management-delete-access-policy.controller';
import { HotelManagementDeleteAccessPolicyUseCase } from './use-cases/hotel-management-delete-access-policy/hotel-management-delete-access-policy.use-case';
import { HotelManagementGetAccessPolicyController } from './use-cases/hotel-management-get-access-policy/hotel-management-get-access-policy.controller';
import { HotelManagementGetAccessPolicyUseCase } from './use-cases/hotel-management-get-access-policy/hotel-management-get-access-policy.use-case';
import { HotelManagementListAccessPoliciesController } from './use-cases/hotel-management-list-access-policies/hotel-management-list-access-policies.controller';
import { HotelManagementListAccessPoliciesUseCase } from './use-cases/hotel-management-list-access-policies/hotel-management-list-access-policies.use-case';
import { HotelManagementUpdateAccessPolicyController } from './use-cases/hotel-management-update-access-policy/hotel-management-update-access-policy.controller';
import { HotelManagementUpdateAccessPolicyUseCase } from './use-cases/hotel-management-update-access-policy/hotel-management-update-access-policy.use-case';

@Module({
  imports: [AccessPoliciesModule],
  controllers: [
    HotelManagementCreateAccessPolicyController,
    HotelManagementListAccessPoliciesController,
    HotelManagementGetAccessPolicyController,
    HotelManagementUpdateAccessPolicyController,
    HotelManagementDeleteAccessPolicyController,
  ],
  providers: [
    HotelManagementCreateAccessPolicyUseCase,
    HotelManagementListAccessPoliciesUseCase,
    HotelManagementGetAccessPolicyUseCase,
    HotelManagementUpdateAccessPolicyUseCase,
    HotelManagementDeleteAccessPolicyUseCase,
  ],
  exports: [
    HotelManagementCreateAccessPolicyUseCase,
    HotelManagementListAccessPoliciesUseCase,
    HotelManagementGetAccessPolicyUseCase,
    HotelManagementUpdateAccessPolicyUseCase,
    HotelManagementDeleteAccessPolicyUseCase,
  ],
})
export class HotelManagementAccessPoliciesModule {}
