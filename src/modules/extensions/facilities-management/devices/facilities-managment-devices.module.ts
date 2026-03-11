import { Module } from '@nestjs/common';
import { CoreModule } from 'src/modules/core/core.module';
import { OmnilockModule } from 'src/modules/integrations/omnilock/omnilock.module';

import { FacilitiesManagementListDevicesController } from './use-cases/facilities-management-list-devices/facilities-management-list-devices.controller';
import { FacilitiesManagementListDevicesUseCase } from './use-cases/facilities-management-list-devices/facilities-management-list-devices.use-case';
import { FacilitiesManagementPullGatewaysController } from './use-cases/facilities-management-pull-gateways/facilities-management-pull-gateways.controller';
import { FacilitiesManagementPullGatewaysUseCase } from './use-cases/facilities-management-pull-gateways/facilities-management-pull-gateways.use-case';

@Module({
  imports: [CoreModule, OmnilockModule],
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
