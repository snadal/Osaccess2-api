import { Module } from '@nestjs/common';

import { FacilitiesManagementDevicesModule } from './devices/facilities-managment-devices.module';
import { FacilitiesManagementInfrastructureModule } from './infrastructure/facilities-managment-devices.module';

@Module({
  imports: [
    FacilitiesManagementInfrastructureModule,
    FacilitiesManagementDevicesModule,
  ],
  exports: [
    FacilitiesManagementInfrastructureModule,
    FacilitiesManagementDevicesModule,
  ],
})
export class FacilitiesManagementModule {}
