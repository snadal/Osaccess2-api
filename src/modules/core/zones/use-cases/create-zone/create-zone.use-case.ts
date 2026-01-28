import { ConflictException, Inject, Injectable, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { Zone } from '../../entities/zone.entity';
import { CreateZoneDto } from './create-zone.dto';

@Injectable({ scope: Scope.REQUEST })
export class CreateZoneUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly logger: ConsoleLoggerService,
    private readonly repositoryService: RepositoryService,
  ) {}

  async execute(
    createZoneDto: CreateZoneDto,
  ): Promise<CommonSingleResponseDto<Zone>> {
    // INPUT DESTRUCTURING

    const { name, ...rest } = createZoneDto;

    // INPUT VALIDATION

    ValidationUtils.validateRequiredFields({
      name,
    });

    // REPOSITORY

    const zoneRepository: Repository<Zone> =
      await this.repositoryService.getRepository(Zone);

    // CONFLICT VALIDATION

    await RepositoryUtils.checkConflictByFieldName({
      repository: zoneRepository,
      value: name,
      fieldName: 'name',
      logger: this.logger,
    });

    // MAX ZONES VALIDATION (5 MAXIMUM ACTIVE ZONES)

    const activeZonesCount = await zoneRepository.count({
      where: { isActive: true },
    });
    if (activeZonesCount >= 5) {
      throw new ConflictException(
        'Maximum number of active zones (5) reached.',
      );
    }

    // CREATE MODEL

    const createdZoneModel = zoneRepository.create({
      name,
      ...rest,
    });

    // SAVE NEW MODEL TO DATABASE

    const savedZone = await RepositoryUtils.save({
      repository: zoneRepository,
      entity: createdZoneModel,
      operation: 'creating',
      logger: this.logger,
    });

    // RESPONSE

    return { data: savedZone };
  }
}
