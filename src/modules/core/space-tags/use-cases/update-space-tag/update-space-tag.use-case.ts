import { Inject, Injectable, NotFoundException, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { SpaceTag } from '../../entities/space-tag.entity';
import { GetSpaceTagUseCase } from '../get-space-tag/get-space-tag.use-case';
import { UpdateSpaceTagDto } from './update-space-tag.dto';

@Injectable({ scope: Scope.REQUEST })
export class UpdateSpaceTagUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
    private readonly getSpaceTagUseCase: GetSpaceTagUseCase,
  ) {}

  async execute(
    updateSpaceTagDto: UpdateSpaceTagDto,
  ): Promise<CommonSingleResponseDto<SpaceTag>> {
    // INPUT DESTRUCTURING

    const { id, name } = updateSpaceTagDto;

    // INPUT VALIDATION

    ValidationUtils.validateRequiredFields({
      id,
    });

    // GET EXISTING SPACE TAG

    let existingSpaceTag: SpaceTag;
    try {
      const response = await this.getSpaceTagUseCase.execute({ id });
      existingSpaceTag = response.data;
    } catch (error) {
      this.logger.warn('PUT /space-tags', error.message);
      throw new NotFoundException(`Space tag not found.`);
    }

    // CHECK THAT THERE IS DATA TO UPDATE

    const { id: _, ...updateData } = updateSpaceTagDto;
    if (Object.keys(updateData).length === 0) {
      return {
        data: existingSpaceTag,
      };
    }

    // REPOSITORY

    const spaceTagRepository: Repository<SpaceTag> =
      await this.repositoryService.getRepository(SpaceTag);

    // NAME CONFLICT VALIDATION
    // Case-insensitive duplicate check, only among active tags; exclude current tag

    if (name) {
      await RepositoryUtils.checkConflictByFieldName({
        repository: spaceTagRepository,
        value: name,
        fieldName: 'name',
        caseInsensitive: true,
        onlyActive: true,
        activeFieldName: 'isActive',
        excludeId: id,
        idFieldName: 'id',
        logger: this.logger,
      });
    }

    // UPDATE

    await RepositoryUtils.update({
      repository: spaceTagRepository,
      criteria: id,
      partialEntity: updateData,
      operation: 'updating',
      logger: this.logger,
    });

    // GET UPDATED SPACE TAG
    const updatedSpaceTagResponse = await this.getSpaceTagUseCase.execute({
      id,
    });
    const updated = updatedSpaceTagResponse.data;

    // RESPONSE

    return {
      data: updated,
    };
  }
}
