import { ConflictException, Inject, Injectable, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { Building } from '../../entities/building.entity';
import { CreateBuildingDto } from './create-building.dto';

@Injectable({ scope: Scope.REQUEST })
export class CreateBuildingUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly logger: ConsoleLoggerService,
    private readonly repositoryService: RepositoryService,
  ) {}

  async execute(
    createBuildingDto: CreateBuildingDto,
  ): Promise<CommonSingleResponseDto<Building>> {
    // INPUT DESTRUCTURING

    const { name, ...rest } = createBuildingDto;

    // INPUT VALIDATION

    ValidationUtils.validateRequiredFields({
      name,
    });

    // REPOSITORY

    const buildingRepository: Repository<Building> =
      await this.repositoryService.getRepository(Building);

    // CONFLICT VALIDATION (case-insensitive, only active buildings)

    await RepositoryUtils.checkConflictByFieldName({
      repository: buildingRepository,
      value: name,
      fieldName: 'name',
      caseInsensitive: true,
      onlyActive: true,
      activeFieldName: 'isActive',
      logger: this.logger,
    });

    // MAX BUILDINGS VALIDATION (5 MAXIMUM ACTIVE BUILDINGS)

    const activeBuildingsCount = await buildingRepository.count({
      where: { isActive: true },
    });
    if (activeBuildingsCount >= 5) {
      throw new ConflictException(
        'Maximum number of active buildings (5) reached.',
      );
    }

    // CREATE MODEL

    const createdBuildingModel = buildingRepository.create({
      name,
      ...rest,
    });

    // SAVE NEW MODEL TO DATABASE

    const savedBuilding = await RepositoryUtils.save({
      repository: buildingRepository,
      entity: createdBuildingModel,
      operation: 'creating',
      logger: this.logger,
    });

    // RESPONSE

    return { data: savedBuilding };
  }
}
