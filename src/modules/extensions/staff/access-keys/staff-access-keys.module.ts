import { Module } from '@nestjs/common';
import { AccessCredentialsModule } from 'src/modules/core/access/access-credentials/access-credentials.module';
import { AccessKeysModule } from 'src/modules/core/access/access-keys/access-keys.module';
import { AccessPoliciesModule } from 'src/modules/core/access/access-policies/access-policies.module';

import { StaffCreateAccessKeyController } from './use-cases/staff-create-access-key/staff-create-access-key.controller';
import { StaffCreateAccessKeyUseCase } from './use-cases/staff-create-access-key/staff-create-access-key.use-case';
import { StaffDeleteAccessKeyController } from './use-cases/staff-delete-access-key/staff-delete-access-key.controller';
import { StaffDeleteAccessKeyUseCase } from './use-cases/staff-delete-access-key/staff-delete-access-key.use-case';
import { StaffGetAccessKeyController } from './use-cases/staff-get-access-key/staff-get-access-key.controller';
import { StaffGetAccessKeyUseCase } from './use-cases/staff-get-access-key/staff-get-access-key.use-case';
import { StaffListAccessKeysController } from './use-cases/staff-list-access-keys/staff-list-access-keys.controller';
import { StaffListAccessKeysUseCase } from './use-cases/staff-list-access-keys/staff-list-access-keys.use-case';
import { StaffLookupAccessByCardUidController } from './use-cases/staff-lookup-access-by-card-uid/staff-lookup-access-by-card-uid.controller';
import { StaffLookupAccessByCardUidUseCase } from './use-cases/staff-lookup-access-by-card-uid/staff-lookup-access-by-card-uid.use-case';
import { StaffUpdateAccessKeyController } from './use-cases/staff-update-access-key/staff-update-access-key.controller';
import { StaffUpdateAccessKeyUseCase } from './use-cases/staff-update-access-key/staff-update-access-key.use-case';

@Module({
  imports: [AccessKeysModule, AccessCredentialsModule, AccessPoliciesModule],
  controllers: [
    StaffListAccessKeysController,
    StaffLookupAccessByCardUidController,
    StaffGetAccessKeyController,
    StaffCreateAccessKeyController,
    StaffUpdateAccessKeyController,
    StaffDeleteAccessKeyController,
  ],
  providers: [
    StaffListAccessKeysUseCase,
    StaffLookupAccessByCardUidUseCase,
    StaffGetAccessKeyUseCase,
    StaffCreateAccessKeyUseCase,
    StaffUpdateAccessKeyUseCase,
    StaffDeleteAccessKeyUseCase,
  ],
  exports: [
    StaffListAccessKeysUseCase,
    StaffLookupAccessByCardUidUseCase,
    StaffGetAccessKeyUseCase,
    StaffCreateAccessKeyUseCase,
    StaffUpdateAccessKeyUseCase,
    StaffDeleteAccessKeyUseCase,
  ],
})
export class StaffAccessKeysModule {}
