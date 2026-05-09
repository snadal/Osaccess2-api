import { Module } from '@nestjs/common';
import { CardReadersModule } from 'src/modules/core/facilities/devices/card-readers/card-readers.module';
import { GatewaysModule } from 'src/modules/core/facilities/devices/gateways/gateways.module';
import { LocksModule } from 'src/modules/core/facilities/devices/locks/locks.module';

import { FacilitiesListDevicesController } from './use-cases/list-devices/list-devices.controller';
import { FacilitiesListDevicesUseCase } from './use-cases/list-devices/list-devices.use-case';

/** Extension grouping for device listings under `/extensions/facilities/devices`. Distinct from core `DevicesModule`. */
@Module({
  imports: [CardReadersModule, GatewaysModule, LocksModule],
  controllers: [FacilitiesListDevicesController],
  providers: [FacilitiesListDevicesUseCase],
  exports: [FacilitiesListDevicesUseCase],
})
export class DevicesModule {}
