import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { GetBuildingUseCase } from 'src/modules/core/buildings/use-cases/get-building/get-building.use-case';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { Floor } from '../../entities/floor.entity';
import { GetFloorUseCase } from '../get-floor/get-floor.use-case';
import { UpdateFloorDto } from './update-floor.dto';

@Injectable({ scope: Scope.REQUEST })
export class UpdateFloorUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly logger: ConsoleLoggerService,
    private readonly repositoryService: RepositoryService,
    private readonly getFloorUseCase: GetFloorUseCase,
    private readonly getBuildingUseCase: GetBuildingUseCase,
  ) {}

  async execute(
    updateFloorDto: UpdateFloorDto,
  ): Promise<CommonSingleResponseDto<Floor>> {
    // INPUT DESTRUCTURE

    const { id } = updateFloorDto;

    // INPUT VALIDATION

    ValidationUtils.validateRequiredFields({ id });

    // GET EXISTING FLOOR

    let existingFloor: Floor;
    try {
      const response = await this.getFloorUseCase.execute({ id });
      existingFloor = response.data;
    } catch (error) {
      this.logger.warn('PUT /floors', error.message);
      throw new NotFoundException(`Floor not found.`);
    }

    // REPOSITORY

    const floorRepository: Repository<Floor> =
      await this.repositoryService.getRepository(Floor);

    // NAME CONFLICT VALIDATION

    if (updateFloorDto.name && updateFloorDto.name !== existingFloor.name) {
      await RepositoryUtils.checkConflictByFieldName({
        repository: floorRepository,
        value: updateFloorDto.name,
        fieldName: 'name',
        logger: this.logger,
      });
    }

    // BUILDING VALIDATION

    if (updateFloorDto.buildingId) {
      try {
        await this.getBuildingUseCase.execute({
          id: updateFloorDto.buildingId,
        });
      } catch (error) {
        this.logger.warn('PUT /floors', error.message);
        throw new BadRequestException(
          `The provided building must exist and be of the correct type.`,
        );
      }
    }

    // CHECK THAT THERE IS DATA TO UPDATE

    const { id: _, ...updateData } = updateFloorDto;
    if (Object.keys(updateData).length === 0) {
      return {
        data: existingFloor,
      };
    }

    // UPDATE

    const updatedFloor = await RepositoryUtils.save({
      repository: floorRepository,
      entity: {
        ...existingFloor,
        ...updateFloorDto,
      } as Floor,
      operation: 'updating',
      logger: this.logger,
    });

    // RESPONSE

    return {
      data: updatedFloor,
    };
  }
}
