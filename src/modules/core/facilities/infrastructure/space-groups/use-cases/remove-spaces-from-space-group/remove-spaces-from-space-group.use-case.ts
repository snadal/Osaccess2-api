import { Injectable, NotFoundException, Scope } from '@nestjs/common';
import { SpaceGroup } from 'src/modules/core/facilities/infrastructure/space-groups/entities/space-group.entity';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { RemoveSpacesFromSpaceGroupDto } from './remove-spaces-from-space-group.dto';

@Injectable({ scope: Scope.REQUEST })
export class RemoveSpacesFromSpaceGroupUseCase {
  constructor(
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(
    removeSpacesFromSpaceGroupDto: RemoveSpacesFromSpaceGroupDto,
  ): Promise<CommonSingleResponseDto<SpaceGroup>> {
    // INPUT DESTRUCTURING
    const { id, spaceIds } = removeSpacesFromSpaceGroupDto;

    // INPUT VALIDATION
    ValidationUtils.validateRequiredFields({
      id,
    });

    // REPOSITORY
    const spaceGroupRepository: Repository<SpaceGroup> =
      await this.repositoryService.getRepository(SpaceGroup);

    // GROUP VALIDATION
    const existingSpaceGroup = await spaceGroupRepository.findOne({
      where: { id, isActive: true },
    });
    if (!existingSpaceGroup) {
      throw new NotFoundException(`Space group not found.`);
    }

    // REMOVE RELATION
    const uniqueSpaceIds = [...new Set(spaceIds)];
    await spaceGroupRepository
      .createQueryBuilder()
      .relation(SpaceGroup, 'spaces')
      .of(id)
      .remove(uniqueSpaceIds);

    // RESPONSE
    const updatedSpaceGroup = await spaceGroupRepository.findOne({
      where: { id },
      relations: ['spaces'],
    });

    if (!updatedSpaceGroup) {
      this.logger.warn(
        'DELETE /space-groups/:id/spaces',
        `Space group ${id} not found after relation update.`,
      );
      throw new NotFoundException(`Space group not found.`);
    }

    return { data: updatedSpaceGroup };
  }
}
