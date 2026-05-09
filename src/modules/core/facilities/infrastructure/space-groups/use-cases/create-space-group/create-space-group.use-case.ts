import { Injectable, Scope } from '@nestjs/common';
import { SpaceGroup } from 'src/modules/core/facilities/infrastructure/space-groups/entities/space-group.entity';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { CreateSpaceGroupDto } from './create-space-group.dto';

@Injectable({ scope: Scope.REQUEST })
export class CreateSpaceGroupUseCase {
  constructor(
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(
    createSpaceGroupDto: CreateSpaceGroupDto,
  ): Promise<CommonSingleResponseDto<SpaceGroup>> {
    // INPUT DESTRUCTURING
    const { name } = createSpaceGroupDto;

    // INPUT VALIDATION
    ValidationUtils.validateRequiredFields({
      name,
    });

    // REPOSITORY
    const spaceGroupRepository: Repository<SpaceGroup> =
      await this.repositoryService.getRepository(SpaceGroup);

    // CONFLICT VALIDATION (case-insensitive, only active groups)
    await RepositoryUtils.checkConflictByFieldName({
      repository: spaceGroupRepository,
      value: name,
      fieldName: 'name',
      caseInsensitive: true,
      onlyActive: true,
      activeFieldName: 'isActive',
      logger: this.logger,
    });

    // CREATE MODEL
    const createdSpaceGroupModel = spaceGroupRepository.create({
      name,
    });

    // SAVE NEW MODEL TO DATABASE
    const savedSpaceGroup = await RepositoryUtils.save({
      repository: spaceGroupRepository,
      entity: createdSpaceGroupModel,
      operation: 'creating',
      logger: this.logger,
    });

    // RESPONSE
    return { data: savedSpaceGroup };
  }
}
