import { Inject, Injectable, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import {
  Zone,
  ZONE_ENTITY_INCLUDE_ENUM,
} from 'src/modules/core/zones/entities/zone.entity';
import { ListZonesUseCase } from 'src/modules/core/zones/use-cases/list-zones/list-zones.use-case';
import { CommonListResponseDto } from 'src/shared/common/dto';

import { FacilitiesManagementListInfrastructureDto } from './facilities-management-list-infrastructure.dto';

@Injectable({ scope: Scope.REQUEST })
export class FacilitiesManagementListInfrastructureUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly listZonesUseCase: ListZonesUseCase,
  ) {}

  async execute(
    dto: FacilitiesManagementListInfrastructureDto,
  ): Promise<CommonListResponseDto<Zone>> {
    // Por ahora simplemente delegamos en ListZonesUseCase con los filtros recibidos.
    // Más adelante se puede enriquecer con lógica específica de la extensión.
    return this.listZonesUseCase.execute({
      limit: -1,
      includeNestedChildren: true,
      includeRelations: [ZONE_ENTITY_INCLUDE_ENUM.FLOORS],
    });
  }
}
