import {
  BadRequestException,
  ConflictException,
  Injectable,
  Scope,
  UnprocessableEntityException,
} from '@nestjs/common';
import {
  Space,
  SPACE_ENTITY_INCLUDE_ENUM,
} from 'src/modules/core/facilities/infrastructure/spaces/entities/space.entity';
import { GetSpaceUseCase } from 'src/modules/core/facilities/infrastructure/spaces/use-cases/get-space/get-space.use-case';
import {
  SUB_SPACE_ENTITY_TYPE_ENUM,
  SubSpace,
} from 'src/modules/core/facilities/infrastructure/sub-spaces/entities/sub-space.entity';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { CreateSubSpaceDto } from './create-sub-space.dto';

@Injectable({ scope: Scope.REQUEST })
export class CreateSubSpaceUseCase {
  constructor(
    private readonly logger: ConsoleLoggerService,
    private readonly repositoryService: RepositoryService,
    private readonly getSpaceUseCase: GetSpaceUseCase,
  ) {}

  async execute(
    createSubSpaceDto: CreateSubSpaceDto,
  ): Promise<CommonSingleResponseDto<SubSpace>> {
    // INPUT DESTRUCTURING

    const { type, spaceId, name = 'Default', ...rest } = createSubSpaceDto;

    // INPUT VALIDATION

    ValidationUtils.validateRequiredFields({
      spaceId,
    });

    // REPOSITORY

    const subSpaceRepository: Repository<SubSpace> =
      await this.repositoryService.getRepository(SubSpace);

    // RELATIONS VALIDATION

    let space: Space = null;

    try {
      const response = await this.getSpaceUseCase.execute({
        id: spaceId,
        includeRelations: [SPACE_ENTITY_INCLUDE_ENUM.SUB_SPACES],
      });
      space = response.data;
    } catch (error) {
      if (error instanceof BadRequestException) {
        this.logger.warn('POST /sub-spaces', error.message);
      }
    }
    if (!space) {
      throw new UnprocessableEntityException(
        `The space provided is not valid.`,
      );
    }

    // MAX SUB SPACES VALIDATION (10 MAXIMUM ACTIVE SUB SPACES PER SPACE)
    const activeSubSpacesCount = await subSpaceRepository.count({
      where: { space: { id: spaceId }, isActive: true },
    });
    if (activeSubSpacesCount >= 10) {
      throw new ConflictException(
        'Maximum number of sub-spaces per space (10) reached.',
      );
    }

    const activeDefaultCount = await subSpaceRepository.count({
      where: {
        space: { id: spaceId },
        type: SUB_SPACE_ENTITY_TYPE_ENUM.DEFAULT,
        isActive: true,
      },
    });

    // DETERMINE TYPE AUTOMATICALLY

    let finalType = type;

    if (!type) {
      // Auto-determine type: if default exists, create complementary, otherwise create default
      if (activeDefaultCount > 0) {
        finalType = SUB_SPACE_ENTITY_TYPE_ENUM.COMPLEMENTARY;
      } else {
        finalType = SUB_SPACE_ENTITY_TYPE_ENUM.DEFAULT;
      }
    }

    // CONFLICT VALIDATION

    if (finalType === SUB_SPACE_ENTITY_TYPE_ENUM.DEFAULT) {
      if (activeDefaultCount >= 1) {
        throw new ConflictException(
          `Only one default sub-space is allowed per space.`,
        );
      }
    }

    // CREATE MODEL

    const createdSubSpaceModel = subSpaceRepository.create({
      type: finalType,
      name,
      space,
      ...rest,
    });

    // SAVE NEW MODEL TO DATABASE

    const savedSubSpace = await RepositoryUtils.save({
      repository: subSpaceRepository,
      entity: createdSubSpaceModel,
      operation: 'creating',
      logger: this.logger,
    });

    // RESPONSE

    return { data: savedSubSpace };
  }
}
