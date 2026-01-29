import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  Scope,
} from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { Zone } from 'src/modules/core/zones/entities/zone.entity';
import { GetZoneUseCase } from 'src/modules/core/zones/use-cases/get-zone/get-zone.use-case';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { Floor } from '../../entities/floor.entity';
import { CreateFloorDto } from './create-floor.dto';

@Injectable({ scope: Scope.REQUEST })
export class CreateFloorUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly logger: ConsoleLoggerService,
    private readonly repositoryService: RepositoryService,
    private readonly getZoneUseCase: GetZoneUseCase,
  ) {}

  async execute(
    createFloorDto: CreateFloorDto,
  ): Promise<CommonSingleResponseDto<Floor>> {
    // INPUT DESTRUCTURING

    const { zoneId, name, description } = createFloorDto;

    // INPUT VALIDATION

    ValidationUtils.validateRequiredFields({
      zoneId,
      name,
    });

    // REPOSITORY

    const floorRepository: Repository<Floor> =
      await this.repositoryService.getRepository(Floor);

    // CONFLICT VALIDATION

    await RepositoryUtils.checkConflictByFieldName({
      repository: floorRepository,
      value: name,
      fieldName: 'name',
      logger: this.logger,
    });

    // RELATIONS VALIDATION

    let zone: Zone;
    try {
      const response = await this.getZoneUseCase.execute({ id: zoneId });
      zone = response.data;
    } catch (error) {
      this.logger.warn('POST /floors', error.message);
      throw new BadRequestException(
        `The provided zone must exist and be of the correct type.`,
      );
    }

    // MAX FLOORS VALIDATION (50 MAXIMUM ACTIVE FLOORS PER ZONE)

    const activeFloorsCount = await floorRepository.count({
      where: { zone: { id: zoneId }, isActive: true },
    });
    if (activeFloorsCount >= 50) {
      throw new ConflictException(
        'Maximum number of active floors per zone (50) reached.',
      );
    }

    // CREATE MODEL

    const createdFloorModel = floorRepository.create({
      name,
      description,
      zone,
    });

    // SAVE NEW MODEL TO DATABASE

    const savedFloor = await RepositoryUtils.save({
      repository: floorRepository,
      entity: createdFloorModel,
      operation: 'creating',
      logger: this.logger,
    });

    // RESPONSE

    return { data: savedFloor };
  }
}
