import {
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { Floor } from 'src/modules/core/floors/entities/floor.entity';
import { GetFloorUseCase } from 'src/modules/core/floors/use-cases/get-floor/get-floor.use-case';
import { Space } from 'src/modules/core/spaces/entities/space.entity';
import { CreateSpaceDto } from 'src/modules/core/spaces/use-cases/create-space/create-space.dto';
import { GetSpaceUseCase } from 'src/modules/core/spaces/use-cases/get-space/get-space.use-case';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

/*
  Space creation flow (step-by-step):
  1) Validate input fields and floor existence.
  2) Check for conflicts (code/type duplicates).
  3) Create and persist the Space entity.
  4) Return the created space.
*/

@Injectable({ scope: Scope.REQUEST })
export class CreateSpaceUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly logger: ConsoleLoggerService,
    private readonly repositoryService: RepositoryService,
    private readonly getSpaceUseCase: GetSpaceUseCase,
    private readonly getFloorUseCase: GetFloorUseCase,
  ) {}

  async execute(
    createSpaceDto: CreateSpaceDto,
  ): Promise<CommonSingleResponseDto<Space>> {
    // INPUT DESTRUCTURING
    const { floorId, type, code, ...rest } = createSpaceDto;

    // INPUT VALIDATION
    ValidationUtils.validateRequiredFields({
      floorId,
      type,
      code,
    });

    // CONFLICT VALIDATION
    try {
      await this.getSpaceUseCase.execute({ type, code });
      throw new ConflictException(
        `Space with type ${type} and code ${code} already exists.`,
      );
    } catch (error) {
      if (!(error instanceof NotFoundException)) {
        this.logger.warn('POST /spaces', error.message);
        throw new ConflictException(
          `Space with type ${type} and code ${code} already exists.`,
        );
      }
    }

    // RELATIONS VALIDATION
    let floor: Floor;
    try {
      const response = await this.getFloorUseCase.execute({ id: floorId });
      floor = response.data;
    } catch (error) {
      this.logger.warn('POST /spaces', error.message);
      throw new NotFoundException(`Floor with id ${floorId} not found.`);
    }

    // REPOSITORY
    const spaceRepository: Repository<Space> =
      await this.repositoryService.getRepository(Space);

    // MAX SPACES VALIDATION (200 MAXIMUM ACTIVE SPACES PER FLOOR)
    const activeSpacesCount = await spaceRepository.count({
      where: { floor: { id: floorId }, isActive: true },
    });
    if (activeSpacesCount >= 200) {
      throw new ConflictException(
        'Maximum number of active spaces per floor (200) reached.',
      );
    }

    // CREATE MODEL
    const createdSpaceModel = spaceRepository.create({
      floorId,
      type,
      code,
      ...rest,
      floor,
    });

    // SAVE NEW MODEL TO DATABASE
    const savedSpace = await RepositoryUtils.save({
      repository: spaceRepository,
      entity: createdSpaceModel,
      operation: 'creating',
      logger: this.logger,
    });

    // RESPONSE
    return { data: savedSpace };
  }
}
