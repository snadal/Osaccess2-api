import { Module } from '@nestjs/common';

import { FacilitiesManagementDevicesModule } from './devices/facilities-management-devices.module';
import { FacilitiesManagementInfrastructureModule } from './infrastructure/facilities-management-infrastructure.module';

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
