import { Inject, Injectable, NotFoundException, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { GetZoneUseCase } from 'src/modules/core/zones/use-cases/get-zone/get-zone.use-case';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { Zone } from '../../entities/zone.entity';
import { UpdateZoneDto } from './update-zone.dto';

@Injectable({ scope: Scope.REQUEST })
export class UpdateZoneUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly repositoryService: RepositoryService,
    private readonly getZoneUseCase: GetZoneUseCase,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(
    updateZoneDto: UpdateZoneDto,
  ): Promise<CommonSingleResponseDto<Zone>> {
    // INPUT DESTRUCTURING

    const { id } = updateZoneDto;

    // INPUT VALIDATION

    ValidationUtils.validateRequiredFields({
      id,
    });

    // GET EXISTING ZONE

    let existingZone: Zone;
    try {
      const response = await this.getZoneUseCase.execute({ id });
      existingZone = response.data;
    } catch (error) {
      this.logger.warn('PUT /zones', error.message);
      throw new NotFoundException(`Zone not found.`);
    }

    // CHECK THAT THERE IS DATA TO UPDATE

    const { id: _, ...updateData } = updateZoneDto;
    if (Object.keys(updateData).length === 0) {
      return {
        data: existingZone,
      };
    }

    // REPOSITORY

    const zoneRepository: Repository<Zone> =
      await this.repositoryService.getRepository(Zone);

    // UPDATE

    const updatedZone = await RepositoryUtils.save({
      repository: zoneRepository,
      entity: {
        ...existingZone,
        ...updateZoneDto,
      } as Zone,
      operation: 'updating',
      logger: this.logger,
    });

    // RESPONSE

    return {
      data: updatedZone,
    };
  }
}
