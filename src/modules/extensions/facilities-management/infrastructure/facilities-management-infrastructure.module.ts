import { Module } from '@nestjs/common';
import { BuildingsModule } from 'src/modules/core/infrastructure/buildings/buildings.module';

import { FacilitiesManagementListInfrastructureController } from './use-cases/facilities-management-list-infrastructure/facilities-management-list-infrastructure.controller';
import { FacilitiesManagementListInfrastructureUseCase } from './use-cases/facilities-management-list-infrastructure/facilities-management-list-infrastructure.use-case';

@Module({
  imports: [BuildingsModule],
  controllers: [FacilitiesManagementListInfrastructureController],
  providers: [FacilitiesManagementListInfrastructureUseCase],
  exports: [FacilitiesManagementListInfrastructureUseCase],
})
export class FacilitiesManagementInfrastructureModule {}
