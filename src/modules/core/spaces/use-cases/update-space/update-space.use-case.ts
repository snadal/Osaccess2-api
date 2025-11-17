import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { GetFloorUseCase } from 'src/modules/core/floors/use-cases/get-floor/get-floor.use-case';
import { Space } from 'src/modules/core/spaces/entities/space.entity';
import { GetSpaceUseCase } from 'src/modules/core/spaces/use-cases/get-space/get-space.use-case';
import { UpdateSpaceDto } from 'src/modules/core/spaces/use-cases/update-space/update-space.dto';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

@Injectable({ scope: Scope.REQUEST })
export class UpdateSpaceUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly repositoryService: RepositoryService,
    private readonly getSpaceUseCase: GetSpaceUseCase,
    private readonly getFloorUseCase: GetFloorUseCase,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(
    updateSpaceDto: UpdateSpaceDto,
  ): Promise<CommonSingleResponseDto<Space>> {
    // INPUT DESTRUCTURE
    const { id } = updateSpaceDto;

    // INPUT VALIDATION
    ValidationUtils.validateRequiredFields({
      id,
    });

    // GET EXISTING SPACE
    let existingSpace: Space;
    try {
      const response = await this.getSpaceUseCase.execute({ id });
      existingSpace = response.data;
    } catch (error) {
      this.logger.warn('PUT /spaces', error.message);
      throw new NotFoundException(`Space not found.`);
    }

    // FLOOR VALIDATION
    if (updateSpaceDto.floorId) {
      try {
        await this.getFloorUseCase.execute({ id: updateSpaceDto.floorId });
      } catch (error) {
        this.logger.warn('PUT /spaces', error.message);
        throw new BadRequestException(
          `The provided floor must exist and be of the correct type.`,
        );
      }
    }

    // CHECK THAT THERE IS DATA TO UPDATE
    const { id: _, ...updateData } = updateSpaceDto;
    if (Object.keys(updateData).length === 0) {
      return {
        data: existingSpace,
      };
    }

    // REPOSITORY
    const spaceRepository: Repository<Space> =
      await this.repositoryService.getRepository(Space);

    // UPDATE
    const updatedSpace = await RepositoryUtils.save({
      repository: spaceRepository,
      entity: {
        ...existingSpace,
        ...updateSpaceDto,
      } as Space,
      operation: 'updating',
      logger: this.logger,
    });

    // RESPONSE
    return {
      data: updatedSpace,
    };
  }
}
