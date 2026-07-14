import { Module } from '@nestjs/common';
import { AccessCredentialsModule } from 'src/modules/core/access/access-credentials/access-credentials.module';
import { AccessKeysModule } from 'src/modules/core/access/access-keys/access-keys.module';
import { AccessPoliciesModule } from 'src/modules/core/access/access-policies/access-policies.module';

import { HotelCreateAccessKeyController } from './use-cases/hotel-create-access-key/hotel-create-access-key.controller';
import { HotelCreateAccessKeyUseCase } from './use-cases/hotel-create-access-key/hotel-create-access-key.use-case';
import { HotelDeleteAccessKeyController } from './use-cases/hotel-delete-access-key/hotel-delete-access-key.controller';
import { HotelDeleteAccessKeyUseCase } from './use-cases/hotel-delete-access-key/hotel-delete-access-key.use-case';
import { HotelGetAccessKeyController } from './use-cases/hotel-get-access-key/hotel-get-access-key.controller';
import { HotelGetAccessKeyUseCase } from './use-cases/hotel-get-access-key/hotel-get-access-key.use-case';
import { HotelListAccessKeysController } from './use-cases/hotel-list-access-keys/hotel-list-access-keys.controller';
import { HotelListAccessKeysUseCase } from './use-cases/hotel-list-access-keys/hotel-list-access-keys.use-case';
import { HotelLookupAccessByCardUidController } from './use-cases/hotel-lookup-access-by-card-uid/hotel-lookup-access-by-card-uid.controller';
import { HotelLookupAccessByCardUidUseCase } from './use-cases/hotel-lookup-access-by-card-uid/hotel-lookup-access-by-card-uid.use-case';
import { HotelUpdateAccessKeyController } from './use-cases/hotel-update-access-key/hotel-update-access-key.controller';
import { HotelUpdateAccessKeyUseCase } from './use-cases/hotel-update-access-key/hotel-update-access-key.use-case';

@Module({
  imports: [AccessKeysModule, AccessCredentialsModule, AccessPoliciesModule],
  controllers: [
    HotelListAccessKeysController,
    HotelLookupAccessByCardUidController,
    HotelGetAccessKeyController,
    HotelCreateAccessKeyController,
    HotelUpdateAccessKeyController,
    HotelDeleteAccessKeyController,
  ],
  providers: [
    HotelListAccessKeysUseCase,
    HotelGetAccessKeyUseCase,
    HotelLookupAccessByCardUidUseCase,
    HotelCreateAccessKeyUseCase,
    HotelUpdateAccessKeyUseCase,
    HotelDeleteAccessKeyUseCase,
  ],
  exports: [
    HotelListAccessKeysUseCase,
    HotelGetAccessKeyUseCase,
    HotelLookupAccessByCardUidUseCase,
    HotelCreateAccessKeyUseCase,
    HotelUpdateAccessKeyUseCase,
    HotelDeleteAccessKeyUseCase,
  ],
})
export class HotelAccessKeysModule {}
