import { Module } from '@nestjs/common';
import { BuildingsModule } from 'src/modules/core/facilities/infrastructure/buildings/buildings.module';

import { FacilitiesListInfrastructureController } from './use-cases/list-infrastructure/list-infrastructure.controller';
import { FacilitiesListInfrastructureUseCase } from './use-cases/list-infrastructure/list-infrastructure.use-case';

/** Extension grouping for infrastructure listing under `/extensions/facilities/infrastructure`. Distinct from core `InfrastructureModule`. */
@Module({
  imports: [BuildingsModule],
  controllers: [FacilitiesListInfrastructureController],
  providers: [FacilitiesListInfrastructureUseCase],
  exports: [FacilitiesListInfrastructureUseCase],
})
export class InfrastructureModule {}
