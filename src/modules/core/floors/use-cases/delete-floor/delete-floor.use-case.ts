import { Inject, Injectable, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonDeleteResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { Floor } from '../../entities/floor.entity';
import { DeleteFloorDto } from './delete-floor.dto';

@Injectable({ scope: Scope.REQUEST })
export class DeleteFloorUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly logger: ConsoleLoggerService,
    private readonly repositoryService: RepositoryService,
  ) {}

  async execute(
    deleteFloorDto: DeleteFloorDto,
  ): Promise<CommonDeleteResponseDto> {
    // INPUT DESTRUCTURING

    const { id } = deleteFloorDto;

    // INPUT VALIDATION

    ValidationUtils.validateRequiredFields({ id });

    // REPOSITORY

    const floorRepository: Repository<Floor> =
      await this.repositoryService.getRepository(Floor);

    // FIND EXISTING MODEL

    const existingFloor = await RepositoryUtils.getEntityByFieldName({
      repository: floorRepository,
      id,
      logger: this.logger,
    });

    // SOFT DELETE MODEL

    if (existingFloor.isActive) {
      existingFloor.isActive = false;
      await RepositoryUtils.save({
        repository: floorRepository,
        entity: existingFloor,
        operation: 'deleting',
        logger: this.logger,
      });
    }

    // RESPONSE

    return { data: { message: 'Floor deleted successfully' } };
  }
}
