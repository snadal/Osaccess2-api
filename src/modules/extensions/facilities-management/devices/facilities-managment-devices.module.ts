import { Module } from '@nestjs/common';
import { CoreModule } from 'src/modules/core/core.module';

import { FacilitiesManagementListDevicesController } from './use-cases/facilities-management-list-devices/facilities-management-list-devices.controller';
import { FacilitiesManagementListDevicesUseCase } from './use-cases/facilities-management-list-devices/facilities-management-list-devices.use-case';

@Module({
  imports: [CoreModule],
  controllers: [FacilitiesManagementListDevicesController],
  providers: [FacilitiesManagementListDevicesUseCase],
  exports: [FacilitiesManagementListDevicesUseCase],
})
export class FacilitiesManagementDevicesModule {}
