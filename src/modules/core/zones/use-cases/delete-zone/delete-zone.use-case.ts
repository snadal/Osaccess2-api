import {
  forwardRef,
  Inject,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { DeleteFloorUseCase } from 'src/modules/core/floors/use-cases/delete-floor/delete-floor.use-case';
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
    @Inject(forwardRef(() => DeleteFloorUseCase))
    private readonly deleteFloorUseCase: DeleteFloorUseCase,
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

    // FIND EXISTING MODEL WITH FLOORS RELATION
    const existingZone = await zoneRepository.findOne({
      where: { id, isActive: true },
      relations: ['floors'],
    });

    if (!existingZone) {
      throw new NotFoundException(`Zone with id ${id} not found.`);
    }

    // DELETE CHILD FLOORS FIRST (CASCADE)
    if (existingZone.floors && existingZone.floors.length > 0) {
      for (const floor of existingZone.floors) {
        await this.deleteFloorUseCase.execute({
          id: floor.id,
        });
      }
    }

    // SOFT DELETE ZONE
    existingZone.isActive = false;
    existingZone.deletedAt = new Date();
    await RepositoryUtils.save({
      repository: zoneRepository,
      entity: existingZone,
      operation: 'deleting',
      logger: this.logger,
    });

    // RESPONSE
    return { data: { message: 'Zone deleted successfully' } };
  }
}
