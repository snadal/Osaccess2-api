import { Module } from '@nestjs/common';
import { AccessCredentialsModule } from 'src/modules/core/access/access-credentials/access-credentials.module';
import { AccessPoliciesModule } from 'src/modules/core/access/access-policies/access-policies.module';

import { HotelManagementCreateAccessCredentialController } from './use-cases/hotel-management-create-access-credential/hotel-management-create-access-credential.controller';
import { HotelManagementCreateAccessCredentialUseCase } from './use-cases/hotel-management-create-access-credential/hotel-management-create-access-credential.use-case';
import { HotelManagementDeleteAccessCredentialController } from './use-cases/hotel-management-delete-access-credential/hotel-management-delete-access-credential.controller';
import { HotelManagementDeleteAccessCredentialUseCase } from './use-cases/hotel-management-delete-access-credential/hotel-management-delete-access-credential.use-case';
import { HotelManagementGetAccessCredentialController } from './use-cases/hotel-management-get-access-credential/hotel-management-get-access-credential.controller';
import { HotelManagementGetAccessCredentialUseCase } from './use-cases/hotel-management-get-access-credential/hotel-management-get-access-credential.use-case';
import { HotelManagementListAccessCredentialsController } from './use-cases/hotel-management-list-access-credentials/hotel-management-list-access-credentials.controller';
import { HotelManagementListAccessCredentialsUseCase } from './use-cases/hotel-management-list-access-credentials/hotel-management-list-access-credentials.use-case';
import { HotelManagementUpdateAccessCredentialController } from './use-cases/hotel-management-update-access-credential/hotel-management-update-access-credential.controller';
import { HotelManagementUpdateAccessCredentialUseCase } from './use-cases/hotel-management-update-access-credential/hotel-management-update-access-credential.use-case';

@Module({
  imports: [AccessCredentialsModule, AccessPoliciesModule],
  controllers: [
    HotelManagementListAccessCredentialsController,
    HotelManagementGetAccessCredentialController,
    HotelManagementCreateAccessCredentialController,
    HotelManagementUpdateAccessCredentialController,
    HotelManagementDeleteAccessCredentialController,
  ],
  providers: [
    HotelManagementListAccessCredentialsUseCase,
    HotelManagementGetAccessCredentialUseCase,
    HotelManagementCreateAccessCredentialUseCase,
    HotelManagementUpdateAccessCredentialUseCase,
    HotelManagementDeleteAccessCredentialUseCase,
  ],
  exports: [
    HotelManagementListAccessCredentialsUseCase,
    HotelManagementGetAccessCredentialUseCase,
    HotelManagementCreateAccessCredentialUseCase,
    HotelManagementUpdateAccessCredentialUseCase,
    HotelManagementDeleteAccessCredentialUseCase,
  ],
})
export class HotelManagementAccessCredentialsModule {}
