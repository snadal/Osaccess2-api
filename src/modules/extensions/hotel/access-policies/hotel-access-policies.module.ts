import { Module } from '@nestjs/common';
import { AccessCredentialsModule } from 'src/modules/core/access/access-credentials/access-credentials.module';
import { AccessKeysModule } from 'src/modules/core/access/access-keys/access-keys.module';
import { AccessPoliciesModule } from 'src/modules/core/access/access-policies/access-policies.module';
import { RepositoryModule } from 'src/modules/repository/repository.module';
import { ConsoleLoggerModule } from 'src/shared/logging/console-logger/console-logger.module';

import { HotelCheckoutAccessPolicyController } from './use-cases/hotel-checkout-access-policy/hotel-checkout-access-policy.controller';
import { HotelCheckoutAccessPolicyUseCase } from './use-cases/hotel-checkout-access-policy/hotel-checkout-access-policy.use-case';
import { HotelCreateAccessPolicyController } from './use-cases/hotel-create-access-policy/hotel-create-access-policy.controller';
import { HotelCreateAccessPolicyUseCase } from './use-cases/hotel-create-access-policy/hotel-create-access-policy.use-case';
import { HotelDeleteAccessPolicyController } from './use-cases/hotel-delete-access-policy/hotel-delete-access-policy.controller';
import { HotelDeleteAccessPolicyUseCase } from './use-cases/hotel-delete-access-policy/hotel-delete-access-policy.use-case';
import { HotelGetAccessPolicyController } from './use-cases/hotel-get-access-policy/hotel-get-access-policy.controller';
import { HotelGetAccessPolicyUseCase } from './use-cases/hotel-get-access-policy/hotel-get-access-policy.use-case';
import { HotelListAccessPoliciesController } from './use-cases/hotel-list-access-policies/hotel-list-access-policies.controller';
import { HotelListAccessPoliciesUseCase } from './use-cases/hotel-list-access-policies/hotel-list-access-policies.use-case';
import { HotelUpdateAccessPolicyController } from './use-cases/hotel-update-access-policy/hotel-update-access-policy.controller';
import { HotelUpdateAccessPolicyUseCase } from './use-cases/hotel-update-access-policy/hotel-update-access-policy.use-case';

@Module({
  imports: [
    AccessPoliciesModule,
    AccessCredentialsModule,
    AccessKeysModule,
    RepositoryModule,
    ConsoleLoggerModule,
  ],
  controllers: [
    HotelCreateAccessPolicyController,
    HotelListAccessPoliciesController,
    HotelGetAccessPolicyController,
    HotelUpdateAccessPolicyController,
    HotelCheckoutAccessPolicyController,
    HotelDeleteAccessPolicyController,
  ],
  providers: [
    HotelCreateAccessPolicyUseCase,
    HotelListAccessPoliciesUseCase,
    HotelGetAccessPolicyUseCase,
    HotelUpdateAccessPolicyUseCase,
    HotelCheckoutAccessPolicyUseCase,
    HotelDeleteAccessPolicyUseCase,
  ],
  exports: [
    HotelCreateAccessPolicyUseCase,
    HotelListAccessPoliciesUseCase,
    HotelGetAccessPolicyUseCase,
    HotelUpdateAccessPolicyUseCase,
    HotelCheckoutAccessPolicyUseCase,
    HotelDeleteAccessPolicyUseCase,
  ],
})
export class HotelAccessPoliciesModule {}
