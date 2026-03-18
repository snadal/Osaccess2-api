import { Inject, Injectable, NotFoundException, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { GetBuildingUseCase } from 'src/modules/core/buildings/use-cases/get-building/get-building.use-case';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { Building } from '../../entities/building.entity';
import { UpdateBuildingDto } from './update-building.dto';

@Injectable({ scope: Scope.REQUEST })
export class UpdateBuildingUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly repositoryService: RepositoryService,
    private readonly getBuildingUseCase: GetBuildingUseCase,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(
    updateBuildingDto: UpdateBuildingDto,
  ): Promise<CommonSingleResponseDto<Building>> {
    // INPUT DESTRUCTURING

    const { id } = updateBuildingDto;

    // INPUT VALIDATION

    ValidationUtils.validateRequiredFields({
      id,
    });

    // GET EXISTING BUILDING

    let existingBuilding: Building;
    try {
      const response = await this.getBuildingUseCase.execute({ id });
      existingBuilding = response.data;
    } catch (error) {
      this.logger.warn('PUT /buildings', error.message);
      throw new NotFoundException(`Building not found.`);
    }

    // CHECK THAT THERE IS DATA TO UPDATE

    const { id: _, ...updateData } = updateBuildingDto;
    if (Object.keys(updateData).length === 0) {
      return {
        data: existingBuilding,
      };
    }

    // REPOSITORY

    const buildingRepository: Repository<Building> =
      await this.repositoryService.getRepository(Building);

    // NAME CONFLICT VALIDATION (if name is being changed)
    // Case-insensitive duplicate check, only among active buildings; exclude current building

    if (updateBuildingDto.name) {
      await RepositoryUtils.checkConflictByFieldName({
        repository: buildingRepository,
        value: updateBuildingDto.name,
        fieldName: 'name',
        caseInsensitive: true,
        onlyActive: true,
        activeFieldName: 'isActive',
        excludeId: id,
        idFieldName: 'id',
        logger: this.logger,
      });
    }

    // UPDATE

    const updatedBuilding = await RepositoryUtils.update({
      repository: buildingRepository,
      criteria: id,
      partialEntity: updateData,
      operation: 'updating',
      logger: this.logger,
    });

    // GET UPDATED BUILDING
    const updatedBuildingResponse = await this.getBuildingUseCase.execute({
      id,
    });
    const updated = updatedBuildingResponse.data;

    // RESPONSE

    return {
      data: updated,
    };
  }
}
