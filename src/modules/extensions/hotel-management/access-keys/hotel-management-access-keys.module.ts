import { Module } from '@nestjs/common';
import { AccessCredentialsModule } from 'src/modules/core/access/access-credentials/access-credentials.module';
import { AccessKeysModule } from 'src/modules/core/access/access-keys/access-keys.module';

import { HotelManagementCreateAccessKeyController } from './use-cases/hotel-management-create-access-key/hotel-management-create-access-key.controller';
import { HotelManagementCreateAccessKeyUseCase } from './use-cases/hotel-management-create-access-key/hotel-management-create-access-key.use-case';
import { HotelManagementDeleteAccessKeyController } from './use-cases/hotel-management-delete-access-key/hotel-management-delete-access-key.controller';
import { HotelManagementDeleteAccessKeyUseCase } from './use-cases/hotel-management-delete-access-key/hotel-management-delete-access-key.use-case';
import { HotelManagementGetAccessKeyController } from './use-cases/hotel-management-get-access-key/hotel-management-get-access-key.controller';
import { HotelManagementGetAccessKeyUseCase } from './use-cases/hotel-management-get-access-key/hotel-management-get-access-key.use-case';
import { HotelManagementListAccessKeysController } from './use-cases/hotel-management-list-access-keys/hotel-management-list-access-keys.controller';
import { HotelManagementListAccessKeysUseCase } from './use-cases/hotel-management-list-access-keys/hotel-management-list-access-keys.use-case';
import { HotelManagementUpdateAccessKeyController } from './use-cases/hotel-management-update-access-key/hotel-management-update-access-key.controller';
import { HotelManagementUpdateAccessKeyUseCase } from './use-cases/hotel-management-update-access-key/hotel-management-update-access-key.use-case';

@Module({
  imports: [AccessKeysModule, AccessCredentialsModule],
  controllers: [
    HotelManagementListAccessKeysController,
    HotelManagementGetAccessKeyController,
    HotelManagementCreateAccessKeyController,
    HotelManagementUpdateAccessKeyController,
    HotelManagementDeleteAccessKeyController,
  ],
  providers: [
    HotelManagementListAccessKeysUseCase,
    HotelManagementGetAccessKeyUseCase,
    HotelManagementCreateAccessKeyUseCase,
    HotelManagementUpdateAccessKeyUseCase,
    HotelManagementDeleteAccessKeyUseCase,
  ],
  exports: [
    HotelManagementListAccessKeysUseCase,
    HotelManagementGetAccessKeyUseCase,
    HotelManagementCreateAccessKeyUseCase,
    HotelManagementUpdateAccessKeyUseCase,
    HotelManagementDeleteAccessKeyUseCase,
  ],
})
export class HotelManagementAccessKeysModule {}
