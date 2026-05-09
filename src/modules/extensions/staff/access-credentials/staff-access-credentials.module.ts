import { Module } from '@nestjs/common';
import { AccessCredentialsModule } from 'src/modules/core/access/access-credentials/access-credentials.module';
import { AccessPoliciesModule } from 'src/modules/core/access/access-policies/access-policies.module';

import { StaffCreateAccessCredentialController } from './use-cases/staff-create-access-credential/staff-create-access-credential.controller';
import { StaffCreateAccessCredentialUseCase } from './use-cases/staff-create-access-credential/staff-create-access-credential.use-case';
import { StaffDeleteAccessCredentialController } from './use-cases/staff-delete-access-credential/staff-delete-access-credential.controller';
import { StaffDeleteAccessCredentialUseCase } from './use-cases/staff-delete-access-credential/staff-delete-access-credential.use-case';
import { StaffGetAccessCredentialController } from './use-cases/staff-get-access-credential/staff-get-access-credential.controller';
import { StaffGetAccessCredentialUseCase } from './use-cases/staff-get-access-credential/staff-get-access-credential.use-case';
import { StaffListAccessCredentialsController } from './use-cases/staff-list-access-credentials/staff-list-access-credentials.controller';
import { StaffListAccessCredentialsUseCase } from './use-cases/staff-list-access-credentials/staff-list-access-credentials.use-case';
import { StaffUpdateAccessCredentialController } from './use-cases/staff-update-access-credential/staff-update-access-credential.controller';
import { StaffUpdateAccessCredentialUseCase } from './use-cases/staff-update-access-credential/staff-update-access-credential.use-case';

@Module({
  imports: [AccessCredentialsModule, AccessPoliciesModule],
  controllers: [
    StaffListAccessCredentialsController,
    StaffGetAccessCredentialController,
    StaffCreateAccessCredentialController,
    StaffUpdateAccessCredentialController,
    StaffDeleteAccessCredentialController,
  ],
  providers: [
    StaffListAccessCredentialsUseCase,
    StaffGetAccessCredentialUseCase,
    StaffCreateAccessCredentialUseCase,
    StaffUpdateAccessCredentialUseCase,
    StaffDeleteAccessCredentialUseCase,
  ],
  exports: [
    StaffListAccessCredentialsUseCase,
    StaffGetAccessCredentialUseCase,
    StaffCreateAccessCredentialUseCase,
    StaffUpdateAccessCredentialUseCase,
    StaffDeleteAccessCredentialUseCase,
  ],
})
export class StaffAccessCredentialsModule {}
