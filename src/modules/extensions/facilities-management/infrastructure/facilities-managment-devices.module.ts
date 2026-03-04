import { Module } from '@nestjs/common';
import { CoreModule } from 'src/modules/core/core.module';

import { FacilitiesManagementListInfrastructureController } from './use-cases/facilities-management-list-infrastructure/facilities-management-list-infrastructure.controller';
import { FacilitiesManagementListInfrastructureUseCase } from './use-cases/facilities-management-list-infrastructure/facilities-management-list-infrastructure.use-case';

@Module({
  imports: [CoreModule],
  controllers: [FacilitiesManagementListInfrastructureController],
  providers: [FacilitiesManagementListInfrastructureUseCase],
  exports: [FacilitiesManagementListInfrastructureUseCase],
})
export class FacilitiesManagementInfrastructureModule {}
