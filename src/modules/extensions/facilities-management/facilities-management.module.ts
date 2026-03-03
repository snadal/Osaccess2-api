import { Module } from '@nestjs/common';
import { CoreModule } from 'src/modules/core/core.module';

import { FacilitiesManagementListDevicesController } from './use-cases/facilities-management-list-devices/facilities-management-list-devices.controller';
import { FacilitiesManagementListDevicesUseCase } from './use-cases/facilities-management-list-devices/facilities-management-list-devices.use-case';
import { FacilitiesManagementListInfrastructureController } from './use-cases/facilities-management-list-infrastructure/facilities-management-list-infrastructure.controller';
import { FacilitiesManagementListInfrastructureUseCase } from './use-cases/facilities-management-list-infrastructure/facilities-management-list-infrastructure.use-case';

@Module({
  imports: [CoreModule],
  controllers: [
    FacilitiesManagementListInfrastructureController,
    FacilitiesManagementListDevicesController,
  ],
  providers: [
    FacilitiesManagementListInfrastructureUseCase,
    FacilitiesManagementListDevicesUseCase,
  ],
  exports: [
    FacilitiesManagementListInfrastructureUseCase,
    FacilitiesManagementListDevicesUseCase,
  ],
})
export class FacilitiesManagementModule {}
