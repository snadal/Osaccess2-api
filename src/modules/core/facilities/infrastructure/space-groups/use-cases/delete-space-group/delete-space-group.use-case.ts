import { Injectable, Scope } from '@nestjs/common';
import { SpaceGroup } from 'src/modules/core/facilities/infrastructure/space-groups/entities/space-group.entity';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonDeleteResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { DeleteSpaceGroupDto } from './delete-space-group.dto';

@Injectable({ scope: Scope.REQUEST })
export class DeleteSpaceGroupUseCase {
  constructor(
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(
    deleteSpaceGroupDto: DeleteSpaceGroupDto,
  ): Promise<CommonDeleteResponseDto> {
    // INPUT DESTRUCTURING
    const { id } = deleteSpaceGroupDto;

    // INPUT VALIDATION
    ValidationUtils.validateRequiredFields({ id });

    // REPOSITORY
    const spaceGroupRepository: Repository<SpaceGroup> =
      await this.repositoryService.getRepository(SpaceGroup);

    // FIND EXISTING MODEL
    const existingSpaceGroup = await RepositoryUtils.getEntityByFieldName({
      repository: spaceGroupRepository,
      id,
      logger: this.logger,
    });

    // SOFT DELETE MODEL
    if (existingSpaceGroup.isActive) {
      existingSpaceGroup.isActive = false;
      existingSpaceGroup.deletedAt = new Date();
      await RepositoryUtils.save({
        repository: spaceGroupRepository,
        entity: existingSpaceGroup,
        operation: 'deleting',
        logger: this.logger,
      });
    }

    // RESPONSE
    return { data: { message: 'Space group deleted successfully' } };
  }
}
