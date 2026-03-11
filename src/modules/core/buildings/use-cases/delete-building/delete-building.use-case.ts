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

import { Building } from '../../entities/building.entity';
import { DeleteBuildingDto } from './delete-building.dto';

@Injectable({ scope: Scope.REQUEST })
export class DeleteBuildingUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly repositoryService: RepositoryService,
    @Inject(forwardRef(() => DeleteFloorUseCase))
    private readonly deleteFloorUseCase: DeleteFloorUseCase,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(
    deleteBuildingDto: DeleteBuildingDto,
  ): Promise<CommonDeleteResponseDto> {
    // INPUT DESTRUCTURING
    const { id } = deleteBuildingDto;

    // INPUT VALIDATION
    ValidationUtils.validateRequiredFields({ id });

    // REPOSITORY
    const buildingRepository: Repository<Building> =
      await this.repositoryService.getRepository(Building);

    // FIND EXISTING MODEL WITH FLOORS RELATION
    const existingBuilding = await buildingRepository.findOne({
      where: { id, isActive: true },
      relations: ['floors'],
    });

    if (!existingBuilding) {
      throw new NotFoundException(`Building with id ${id} not found.`);
    }

    // DELETE CHILD FLOORS FIRST (CASCADE)
    const floors = existingBuilding.floors ?? [];
    if (floors.length > 0) {
      await Promise.all(
        floors.map(async floor => {
          try {
            await this.deleteFloorUseCase.execute({ id: floor.id });
          } catch (error) {
            if (error instanceof NotFoundException) {
              return;
            }
            this.logger.error('DELETE /buildings', error.message, error.stack);
            throw error;
          }
        }),
      );
    }

    // SOFT DELETE BUILDING
    existingBuilding.isActive = false;
    existingBuilding.deletedAt = new Date();
    await RepositoryUtils.save({
      repository: buildingRepository,
      entity: existingBuilding,
      operation: 'deleting',
      logger: this.logger,
    });

    // RESPONSE
    return { data: { message: 'Building deleted successfully' } };
  }
}
