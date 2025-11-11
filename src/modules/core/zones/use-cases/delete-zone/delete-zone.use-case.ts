import { Inject, Injectable, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonDeleteResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { Zone } from '../../entities/zone.entity';
import { DeleteZoneDto } from './delete-zone.dto';

@Injectable({ scope: Scope.REQUEST })
export class DeleteZoneUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(
    deleteZoneDto: DeleteZoneDto,
  ): Promise<CommonDeleteResponseDto> {
    // INPUT DESTRUCTURING
    const { id } = deleteZoneDto;

    // INPUT VALIDATION
    ValidationUtils.validateRequiredFields({ id });

    // REPOSITORY
    const zoneRepository: Repository<Zone> =
      await this.repositoryService.getRepository(Zone);

    // FIND EXISTING MODEL
    const existingZone = await RepositoryUtils.getEntityByFieldName({
      repository: zoneRepository,
      id,
      logger: this.logger,
    });

    // SOFT DELETE MODEL
    if (existingZone.isActive) {
      existingZone.isActive = false;
      await RepositoryUtils.save({
        repository: zoneRepository,
        entity: existingZone,
        operation: 'deleting',
        logger: this.logger,
      });
    }

    // RESPONSE
    return { data: { message: 'Zone deleted successfully' } };
  }
}
