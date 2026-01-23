import { Inject, Injectable, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonDeleteResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { SpaceTag } from '../../entities/space-tag.entity';
import { DeleteSpaceTagDto } from './delete-space-tag.dto';

@Injectable({ scope: Scope.REQUEST })
export class DeleteSpaceTagUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(
    deleteSpaceTagDto: DeleteSpaceTagDto,
  ): Promise<CommonDeleteResponseDto> {
    // INPUT DESTRUCTURING

    const { id } = deleteSpaceTagDto;

    // INPUT VALIDATION

    ValidationUtils.validateRequiredFields({ id });

    // REPOSITORY

    const spaceTagRepository: Repository<SpaceTag> =
      await this.repositoryService.getRepository(SpaceTag);

    // FIND EXISTING MODEL

    const existingSpaceTag = await RepositoryUtils.getEntityByFieldName({
      repository: spaceTagRepository,
      id,
      logger: this.logger,
    });

    // SOFT DELETE MODEL

    if (existingSpaceTag.isActive) {
      existingSpaceTag.isActive = false;
      existingSpaceTag.deletedAt = new Date();
      await RepositoryUtils.save({
        repository: spaceTagRepository,
        entity: existingSpaceTag,
        operation: 'deleting',
        logger: this.logger,
      });
    }

    // RESPONSE

    return { data: { message: 'Space tag deleted successfully' } };
  }
}
