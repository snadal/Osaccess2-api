import { Inject, Injectable, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import {
  Building,
  BUILDING_ENTITY_INCLUDE_ENUM,
} from 'src/modules/core/buildings/entities/building.entity';
import { ListBuildingsUseCase } from 'src/modules/core/buildings/use-cases/list-buildings/list-buildings.use-case';
import { CommonListResponseDto } from 'src/shared/common/dto';

@Injectable({ scope: Scope.REQUEST })
export class FacilitiesManagementListInfrastructureUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly listBuildingsUseCase: ListBuildingsUseCase,
  ) {}

  async execute(): Promise<CommonListResponseDto<Building>> {
    return this.listBuildingsUseCase.execute({
      limit: -1,
      includeNestedChildren: true,
      includeRelations: [BUILDING_ENTITY_INCLUDE_ENUM.FLOORS],
    });
  }
}
