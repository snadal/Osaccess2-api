import { Module } from '@nestjs/common';
import { AccessCredentialsModule } from 'src/modules/core/access/access-credentials/access-credentials.module';
import { AccessPoliciesModule } from 'src/modules/core/access/access-policies/access-policies.module';

import { HotelCreateAccessCredentialController } from './use-cases/hotel-create-access-credential/hotel-create-access-credential.controller';
import { HotelCreateAccessCredentialUseCase } from './use-cases/hotel-create-access-credential/hotel-create-access-credential.use-case';
import { HotelCreateMigrationAccessCredentialController } from './use-cases/hotel-create-migration-access-credential/hotel-create-migration-access-credential.controller';
import { HotelCreateMigrationAccessCredentialUseCase } from './use-cases/hotel-create-migration-access-credential/hotel-create-migration-access-credential.use-case';
import { HotelDeleteAccessCredentialController } from './use-cases/hotel-delete-access-credential/hotel-delete-access-credential.controller';
import { HotelDeleteAccessCredentialUseCase } from './use-cases/hotel-delete-access-credential/hotel-delete-access-credential.use-case';
import { HotelGetAccessCredentialController } from './use-cases/hotel-get-access-credential/hotel-get-access-credential.controller';
import { HotelGetAccessCredentialUseCase } from './use-cases/hotel-get-access-credential/hotel-get-access-credential.use-case';
import { HotelListAccessCredentialsController } from './use-cases/hotel-list-access-credentials/hotel-list-access-credentials.controller';
import { HotelListAccessCredentialsUseCase } from './use-cases/hotel-list-access-credentials/hotel-list-access-credentials.use-case';
import { HotelUpdateAccessCredentialController } from './use-cases/hotel-update-access-credential/hotel-update-access-credential.controller';
import { HotelUpdateAccessCredentialUseCase } from './use-cases/hotel-update-access-credential/hotel-update-access-credential.use-case';

@Module({
  imports: [AccessCredentialsModule, AccessPoliciesModule],
  controllers: [
    HotelListAccessCredentialsController,
    HotelGetAccessCredentialController,
    HotelCreateAccessCredentialController,
    HotelCreateMigrationAccessCredentialController,
    HotelUpdateAccessCredentialController,
    HotelDeleteAccessCredentialController,
  ],
  providers: [
    HotelListAccessCredentialsUseCase,
    HotelGetAccessCredentialUseCase,
    HotelCreateAccessCredentialUseCase,
    HotelCreateMigrationAccessCredentialUseCase,
    HotelUpdateAccessCredentialUseCase,
    HotelDeleteAccessCredentialUseCase,
  ],
  exports: [
    HotelListAccessCredentialsUseCase,
    HotelGetAccessCredentialUseCase,
    HotelCreateAccessCredentialUseCase,
    HotelCreateMigrationAccessCredentialUseCase,
    HotelUpdateAccessCredentialUseCase,
    HotelDeleteAccessCredentialUseCase,
  ],
})
export class HotelAccessCredentialsModule {}
