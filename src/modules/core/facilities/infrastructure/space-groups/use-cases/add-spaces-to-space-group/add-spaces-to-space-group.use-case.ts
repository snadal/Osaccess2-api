import {
  BadRequestException,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { SpaceGroup } from 'src/modules/core/facilities/infrastructure/space-groups/entities/space-group.entity';
import { Space } from 'src/modules/core/facilities/infrastructure/spaces/entities/space.entity';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { In, Repository } from 'typeorm';

import { AddSpacesToSpaceGroupDto } from './add-spaces-to-space-group.dto';

@Injectable({ scope: Scope.REQUEST })
export class AddSpacesToSpaceGroupUseCase {
  constructor(
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(
    addSpacesToSpaceGroupDto: AddSpacesToSpaceGroupDto,
  ): Promise<CommonSingleResponseDto<SpaceGroup>> {
    // INPUT DESTRUCTURING
    const { id, spaceIds } = addSpacesToSpaceGroupDto;

    // INPUT VALIDATION
    ValidationUtils.validateRequiredFields({
      id,
    });

    // REPOSITORY
    const spaceGroupRepository: Repository<SpaceGroup> =
      await this.repositoryService.getRepository(SpaceGroup);
    const spaceRepository: Repository<Space> =
      await this.repositoryService.getRepository(Space);

    // GROUP VALIDATION
    const existingSpaceGroup = await spaceGroupRepository.findOne({
      where: { id, isActive: true },
    });
    if (!existingSpaceGroup) {
      throw new NotFoundException(`Space group not found.`);
    }

    // SPACES VALIDATION
    const uniqueSpaceIds = [...new Set(spaceIds)];
    const existingSpaces = await spaceRepository.find({
      where: { id: In(uniqueSpaceIds), isActive: true },
      select: ['id'],
    });
    const existingSpaceIds = existingSpaces.map(space => space.id);
    const missingSpaceIds = uniqueSpaceIds.filter(
      spaceId => !existingSpaceIds.includes(spaceId),
    );

    if (missingSpaceIds.length > 0) {
      throw new BadRequestException(
        `Some spaces were not found or are inactive: [${missingSpaceIds.join(', ')}].`,
      );
    }

    // ADD RELATION
    await spaceGroupRepository
      .createQueryBuilder()
      .relation(SpaceGroup, 'spaces')
      .of(id)
      .add(uniqueSpaceIds);

    // RESPONSE
    const updatedSpaceGroup = await spaceGroupRepository.findOne({
      where: { id },
      relations: ['spaces'],
    });

    if (!updatedSpaceGroup) {
      this.logger.warn(
        'POST /space-groups/:id/spaces',
        `Space group ${id} not found after relation update.`,
      );
      throw new NotFoundException(`Space group not found.`);
    }

    return { data: updatedSpaceGroup };
  }
}
