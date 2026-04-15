import { Module } from '@nestjs/common';
import { CardReadersModule } from 'src/modules/core/facilities/card-readers/card-readers.module';
import { GatewaySlotsModule } from 'src/modules/core/facilities/gateway-slots/gateway-slots.module';
import { GatewaysModule } from 'src/modules/core/facilities/gateways/gateways.module';
import { LocksModule } from 'src/modules/core/facilities/locks/locks.module';
import { OmnilockModule } from 'src/modules/integrations/omnilock/omnilock.module';

import { FacilitiesManagementListDevicesController } from './use-cases/facilities-management-list-devices/facilities-management-list-devices.controller';
import { FacilitiesManagementListDevicesUseCase } from './use-cases/facilities-management-list-devices/facilities-management-list-devices.use-case';
import { FacilitiesManagementPullGatewaysController } from './use-cases/facilities-management-pull-gateways/facilities-management-pull-gateways.controller';
import { FacilitiesManagementPullGatewaysUseCase } from './use-cases/facilities-management-pull-gateways/facilities-management-pull-gateways.use-case';

@Module({
  imports: [
    CardReadersModule,
    GatewaysModule,
    LocksModule,
    GatewaySlotsModule,
    OmnilockModule,
  ],
  controllers: [
    FacilitiesManagementListDevicesController,
    FacilitiesManagementPullGatewaysController,
  ],
  providers: [
    FacilitiesManagementListDevicesUseCase,
    FacilitiesManagementPullGatewaysUseCase,
  ],
  exports: [
    FacilitiesManagementListDevicesUseCase,
    FacilitiesManagementPullGatewaysUseCase,
  ],
})
export class FacilitiesManagementDevicesModule {}
