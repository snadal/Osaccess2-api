import { Injectable, NotFoundException, Scope } from '@nestjs/common';
import { SpaceGroup } from 'src/modules/core/facilities/infrastructure/space-groups/entities/space-group.entity';
import { GetSpaceGroupUseCase } from 'src/modules/core/facilities/infrastructure/space-groups/use-cases/get-space-group/get-space-group.use-case';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { UpdateSpaceGroupDto } from './update-space-group.dto';

@Injectable({ scope: Scope.REQUEST })
export class UpdateSpaceGroupUseCase {
  constructor(
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
    private readonly getSpaceGroupUseCase: GetSpaceGroupUseCase,
  ) {}

  async execute(
    updateSpaceGroupDto: UpdateSpaceGroupDto,
  ): Promise<CommonSingleResponseDto<SpaceGroup>> {
    // INPUT DESTRUCTURING
    const { id, name } = updateSpaceGroupDto;

    // INPUT VALIDATION
    ValidationUtils.validateRequiredFields({
      id,
    });

    // GET EXISTING SPACE GROUP
    let existingSpaceGroup: SpaceGroup;
    try {
      const response = await this.getSpaceGroupUseCase.execute({ id });
      existingSpaceGroup = response.data;
    } catch (error) {
      this.logger.warn('PUT /space-groups', error.message);
      throw new NotFoundException(`Space group not found.`);
    }

    // CHECK THAT THERE IS DATA TO UPDATE
    const { id: _, ...updateData } = updateSpaceGroupDto;
    if (Object.keys(updateData).length === 0) {
      return {
        data: existingSpaceGroup,
      };
    }

    // REPOSITORY
    const spaceGroupRepository: Repository<SpaceGroup> =
      await this.repositoryService.getRepository(SpaceGroup);

    // NAME CONFLICT VALIDATION
    if (name) {
      await RepositoryUtils.checkConflictByFieldName({
        repository: spaceGroupRepository,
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
      repository: spaceGroupRepository,
      criteria: id,
      partialEntity: updateData,
      operation: 'updating',
      logger: this.logger,
    });

    // GET UPDATED SPACE GROUP
    const updatedSpaceGroupResponse = await this.getSpaceGroupUseCase.execute({
      id,
    });
    const updated = updatedSpaceGroupResponse.data;

    // RESPONSE
    return {
      data: updated,
    };
  }
}
