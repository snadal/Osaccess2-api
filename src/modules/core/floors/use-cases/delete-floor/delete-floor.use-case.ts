import {
  forwardRef,
  Inject,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { DeleteSpaceUseCase } from 'src/modules/core/spaces/use-cases/delete-space/delete-space.use-case';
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
    @Inject(forwardRef(() => DeleteSpaceUseCase))
    private readonly deleteSpaceUseCase: DeleteSpaceUseCase,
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

    // FIND EXISTING MODEL WITH SPACES RELATION

    const existingFloor = await floorRepository.findOne({
      where: { id, isActive: true },
      relations: ['spaces'],
    });

    if (!existingFloor) {
      throw new NotFoundException(`Floor with id ${id} not found.`);
    }

    // DELETE CHILD SPACES FIRST (CASCADE)
    const spaces = existingFloor.spaces ?? [];
    if (spaces.length > 0) {
      await Promise.all(
        spaces.map(async space => {
          try {
            await this.deleteSpaceUseCase.execute({ id: space.id });
          } catch (error) {
            if (error instanceof NotFoundException) {
              return;
            }
            this.logger.error('DELETE /floors', error.message, error.stack);
            throw error;
          }
        }),
      );
    }

    // SOFT DELETE FLOOR

    existingFloor.isActive = false;
    existingFloor.deletedAt = new Date();
    await RepositoryUtils.save({
      repository: floorRepository,
      entity: existingFloor,
      operation: 'deleting',
      logger: this.logger,
    });

    // RESPONSE

    return { data: { message: 'Floor deleted successfully' } };
  }
}
