import { Module } from '@nestjs/common';
import { CoreModule } from 'src/modules/core/core.module';

import { HotelManagementCreateKeyController } from './use-cases/hotel-management-create-key/hotel-management-create-key.controller';
import { HotelManagementCreateKeyUseCase } from './use-cases/hotel-management-create-key/hotel-management-create-key.use-case';
import { HotelManagementDeleteKeyController } from './use-cases/hotel-management-delete-key/hotel-management-delete-key.controller';
import { HotelManagementDeleteKeyUseCase } from './use-cases/hotel-management-delete-key/hotel-management-delete-key.use-case';
import { HotelManagementGetKeyController } from './use-cases/hotel-management-get-key/hotel-management-get-key.controller';
import { HotelManagementGetKeyUseCase } from './use-cases/hotel-management-get-key/hotel-management-get-key.use-case';
import { HotelManagementListKeysController } from './use-cases/hotel-management-list-keys/hotel-management-list-keys.controller';
import { HotelManagementListKeysUseCase } from './use-cases/hotel-management-list-keys/hotel-management-list-keys.use-case';
import { HotelManagementUpdateKeyController } from './use-cases/hotel-management-update-key/hotel-management-update-key.controller';
import { HotelManagementUpdateKeyUseCase } from './use-cases/hotel-management-update-key/hotel-management-update-key.use-case';

@Module({
  imports: [CoreModule],
  controllers: [
    HotelManagementListKeysController,
    HotelManagementGetKeyController,
    HotelManagementCreateKeyController,
    HotelManagementUpdateKeyController,
    HotelManagementDeleteKeyController,
  ],
  providers: [
    HotelManagementListKeysUseCase,
    HotelManagementGetKeyUseCase,
    HotelManagementCreateKeyUseCase,
    HotelManagementUpdateKeyUseCase,
    HotelManagementDeleteKeyUseCase,
  ],
  exports: [
    HotelManagementListKeysUseCase,
    HotelManagementGetKeyUseCase,
    HotelManagementCreateKeyUseCase,
    HotelManagementUpdateKeyUseCase,
    HotelManagementDeleteKeyUseCase,
  ],
})
export class HotelManagementKeysModule {}
