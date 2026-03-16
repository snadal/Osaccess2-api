import { Injectable, Scope } from '@nestjs/common';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { SpaceTag } from '../../entities/space-tag.entity';
import { CreateSpaceTagDto } from './create-space-tag.dto';

@Injectable({ scope: Scope.REQUEST })
export class CreateSpaceTagUseCase {
  constructor(
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(
    createSpaceTagDto: CreateSpaceTagDto,
  ): Promise<CommonSingleResponseDto<SpaceTag>> {
    // INPUT DESTRUCTURING

    const { name } = createSpaceTagDto;

    // INPUT VALIDATION

    ValidationUtils.validateRequiredFields({
      name,
    });

    // REPOSITORY

    const spaceTagRepository: Repository<SpaceTag> =
      await this.repositoryService.getRepository(SpaceTag);

    // CONFLICT VALIDATION (case-insensitive, only active tags)

    await RepositoryUtils.checkConflictByFieldName({
      repository: spaceTagRepository,
      value: name,
      fieldName: 'name',
      caseInsensitive: true,
      onlyActive: true,
      activeFieldName: 'isActive',
      logger: this.logger,
    });

    // CREATE MODEL

    const createdSpaceTagModel = spaceTagRepository.create({
      name,
    });

    // SAVE NEW MODEL TO DATABASE

    const savedSpaceTag = await RepositoryUtils.save({
      repository: spaceTagRepository,
      entity: createdSpaceTagModel,
      operation: 'creating',
      logger: this.logger,
    });

    // RESPONSE

    return { data: savedSpaceTag };
  }
}
