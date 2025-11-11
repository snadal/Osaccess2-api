import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  Scope,
  UnprocessableEntityException,
} from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import {
  SPACE_ENTITY_INCLUDE_ENUM,
  SUB_SPACE_ENTITY_TYPE_ENUM,
} from 'src/lib/constants/entity-enum.constant';
import { Space } from 'src/modules/core/spaces/entities/space.entity';
import { GetSpaceUseCase } from 'src/modules/core/spaces/use-cases/get-space/get-space.use-case';
import { PostSubSpaceDto } from 'src/modules/core/sub-space/commands/post-sub-space/post-sub-space.dto';
import { SubSpace } from 'src/modules/core/sub-space/entities/sub-space.entity';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

@Injectable({ scope: Scope.REQUEST })
export class PostSubSpaceUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly logger: ConsoleLoggerService,
    private readonly repositoryService: RepositoryService,
    private readonly getSpaceUseCase: GetSpaceUseCase,
  ) {}

  async execute(postSubSpaceDto: PostSubSpaceDto): Promise<{ data: SubSpace }> {
    // INPUT DESTRUCTURE

    const { type, spaceId, name = 'Default' } = postSubSpaceDto;

    // INPUT VALIDATION

    if (!type || !spaceId) {
      throw new BadRequestException(
        'Missing required fields. Please provide type, spaceId.',
      );
    }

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
        this.logger.warn('POST /spaces', error.message);
      }
    }
    if (!space) {
      throw new UnprocessableEntityException(
        `The space provided is not valid.`,
      );
    }

    // CONFLICT VALIDATION

    if (type === SUB_SPACE_ENTITY_TYPE_ENUM.DEFAULT) {
      const defaultSubSpaces = space.subSpaces.filter(
        subSpace => subSpace.type === SUB_SPACE_ENTITY_TYPE_ENUM.DEFAULT,
      );
      if (defaultSubSpaces.length >= 1) {
        throw new ConflictException(
          `Only one default sub-space is allowed per space.`,
        );
      }
    }

    // REPOSITORY

    const subSpaceRepository: Repository<SubSpace> =
      await this.repositoryService.getRepository(SubSpace);

    // CREATE MODEL

    const createdSubSpaceModel = subSpaceRepository.create(postSubSpaceDto);

    createdSubSpaceModel.name = name;
    createdSubSpaceModel.space = space;

    // SAVE MODEL TO DATABASE

    const savedSubSpace = await subSpaceRepository.save(createdSubSpaceModel);

    // RESPONSE

    return { data: savedSubSpace };
  }
}
